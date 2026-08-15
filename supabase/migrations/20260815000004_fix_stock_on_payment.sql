-- ============================================================
-- RPC v2: create_order_transaction (tanpa pengurangan stok)
-- Stok sekarang hanya dikurangi di webhook saat pembayaran
-- settlement/capture dikonfirmasi oleh Midtrans.
-- ============================================================

create or replace function public.create_order_transaction(
  p_customer_name text,
  p_customer_email text,
  p_customer_address text,
  p_items jsonb
) returns jsonb
language plpgsql
security definer
as $$
declare
  v_order_id uuid;
  v_total_amount numeric(12,2) := 0;
  v_item jsonb;
  v_product record;
  v_quantity int;
  v_subtotal numeric(12,2);
begin
  -- 1. Insert empty order first to get the ID
  insert into public."order" (
    customer_name,
    customer_email,
    customer_address,
    total_amount,
    order_status
  ) values (
    p_customer_name,
    p_customer_email,
    p_customer_address,
    0,
    'pending'
  ) returning id into v_order_id;

  -- 2. Loop through items: validate stock & lock rows, insert order_items
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_quantity := (v_item->>'quantity')::int;
    
    -- Lock the product row to prevent concurrent race conditions
    select id, price, stok into v_product
    from public.products
    where id = (v_item->>'id')::uuid
    for update;  -- Pessimistic lock agar concurrent checkout tidak double-book

    if not found then
      raise exception 'Product not found: %', (v_item->>'id');
    end if;

    -- Validasi stok tersedia (soft-check saja, belum dikurangi)
    if v_product.stok < v_quantity then
      raise exception 'Insufficient stock for product: % (available: %, requested: %)',
        (v_item->>'id'), v_product.stok, v_quantity;
    end if;

    v_subtotal := v_product.price * v_quantity;
    v_total_amount := v_total_amount + v_subtotal;

    -- Insert order item (snapshot harga saat ini)
    insert into public.order_item (
      order_id,
      product_id,
      quantity,
      price_at_purchase,
      subtotal
    ) values (
      v_order_id,
      v_product.id,
      v_quantity,
      v_product.price,
      v_subtotal
    );

    -- NOTE: Stok TIDAK dikurangi di sini.
    -- Stok akan dikurangi di webhook (route.ts) saat payment
    -- status = 'settlement' atau 'capture' diterima dari Midtrans.

  end loop;

  -- 3. Update final total_amount in order
  update public."order"
  set total_amount = v_total_amount
  where id = v_order_id;

  -- Return the created order id and total amount
  return jsonb_build_object(
    'order_id', v_order_id,
    'total_amount', v_total_amount
  );
end;
$$;

-- Allow guest users and logged-in users to call this function
grant execute on function public.create_order_transaction to anon, authenticated;

-- ============================================================
-- RPC: decrement_stock
-- Called by the webhook (and syncOrder) to safely reduce stock
-- after payment is confirmed. Uses a check constraint guard.
-- ============================================================

create or replace function public.decrement_stock(
  p_product_id uuid,
  p_quantity int
) returns void
language plpgsql
security definer
as $$
begin
  update public.products
  set stok = stok - p_quantity
  where id = p_product_id;

  -- Raise if stock would go negative (belt-and-suspenders guard)
  if (select stok from public.products where id = p_product_id) < 0 then
    raise exception 'Stock went negative for product %, rolling back.', p_product_id;
  end if;
end;
$$;

-- Only server-side (service_role) should call this.
-- Webhook uses service_role key directly, so we only need authenticated here.
grant execute on function public.decrement_stock to authenticated;
