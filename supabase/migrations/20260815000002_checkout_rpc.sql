-- ============================================================
-- RPC: create_order_transaction
-- Handles inserting an order and its items in a single transaction.
-- This ensures reliability so we don't end up with an order
-- without items if something fails.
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

  -- 2. Loop through items, calculate prices, insert order_items
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_quantity := (v_item->>'quantity')::int;
    
    -- Get current product price and verify stock
    select id, price, stok into v_product
    from public.products
    where id = (v_item->>'id')::uuid;

    if not found then
      raise exception 'Product not found: %', (v_item->>'id');
    end if;

    if v_product.stok < v_quantity then
      raise exception 'Insufficient stock for product: %', (v_item->>'id');
    end if;

    v_subtotal := v_product.price * v_quantity;
    v_total_amount := v_total_amount + v_subtotal;

    -- Insert order item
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

    -- Decrease product stock
    update public.products
    set stok = stok - v_quantity
    where id = v_product.id;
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
