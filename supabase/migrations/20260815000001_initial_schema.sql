create extension if not exists "uuid-ossp";

create table public.admin (
    id uuid primary key references auth.users(id) on delete cascade,
    email text not null unique,
    created_at timestamptz not null default now()
);

comment on table public.admin is 'Pengelola toko (admin).';

create table public.products (
    id uuid primary key default gen_random_uuid(),

    admin_id uuid not null
        references public.admin(id)
        on delete cascade,

    name text not null,

    stok integer not null default 0
        check (stok >= 0),

    description text,

    price numeric(12,2) not null default 0
        check (price >= 0),

    img text,

    created_at timestamptz not null default now()
);

create index idx_products_admin_id
on public.products(admin_id);

comment on table public.products
is 'Produk yang dijual di toko.';



create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.admin
        where id = (select auth.uid())
    );
$$;



create table public."order" (
    id uuid primary key default gen_random_uuid(),

    customer_name text not null,

    customer_email text not null,

    customer_address text not null,

    total_amount numeric(12,2) not null default 0,

    midtrans_order_id text unique,

    snap_token text,

    order_status text not null default 'pending'
        check (
            order_status in (
                'pending',
                'awaiting_payment',
                'paid',
                'processing',
                'completed',
                'cancelled',
                'expired'
            )
        ),

    updated_at timestamptz not null default now()
);

create index idx_order_status
on public."order"(order_status);

comment on table public."order"
is 'Pesanan dari customer (guest checkout).';


create table public.order_item (
    id uuid primary key default gen_random_uuid(),

    order_id uuid not null
        references public."order"(id)
        on delete cascade,

    product_id uuid not null
        references public.products(id)
        on delete restrict,

    quantity integer not null default 1
        check (quantity > 0),

    price_at_purchase numeric(12,2) not null default 0,

    subtotal numeric(12,2) not null default 0
);

create index idx_order_item_order_id
on public.order_item(order_id);

create index idx_order_item_product_id
on public.order_item(product_id);

comment on table public.order_item
is 'Rincian produk dalam setiap order (multi-produk).';


create table public.payment (
    id uuid primary key default gen_random_uuid(),

    order_id uuid not null
        references public."order"(id)
        on delete cascade,

    midtrans_transaction_id text,

    transaction_status text not null default 'pending',

    payment_type text,

    gross_amount numeric(12,2) not null default 0,

    transaction_time timestamptz,

    raw_response jsonb,

    created_at timestamptz not null default now()
);

create index idx_payment_order_id
on public.payment(order_id);

comment on table public.payment
is 'Data transaksi pembayaran dari Midtrans.';


alter table public.admin enable row level security;
alter table public.products enable row level security;
alter table public."order" enable row level security;
alter table public.order_item enable row level security;
alter table public.payment enable row level security;



create policy "admin: select own row"
on public.admin
for select
to authenticated
using (id = auth.uid());



create policy "products: public read"
on public.products
for select
to anon, authenticated
using (true);


create policy "products: admin insert"
on public.products
for insert
to authenticated
with check (public.is_admin());


create policy "products: admin update"
on public.products
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());


create policy "products: admin delete"
on public.products
for delete
to authenticated
using (public.is_admin());


create policy "order: public insert"
on public."order"
for insert
to anon, authenticated
with check (true);


create policy "order: admin select"
on public."order"
for select
to authenticated
using (public.is_admin());


create policy "order: admin update"
on public."order"
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());


create policy "order: admin delete"
on public."order"
for delete
to authenticated
using (public.is_admin());

create policy "order_item: public insert"
on public.order_item
for insert
to anon, authenticated
with check (true);


create policy "order_item: admin select"
on public.order_item
for select
to authenticated
using (public.is_admin());


create policy "order_item: admin update"
on public.order_item
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());


create policy "order_item: admin delete"
on public.order_item
for delete
to authenticated
using (public.is_admin());

create policy "payment: admin select"
on public.payment
for select
to authenticated
using (public.is_admin());


alter publication supabase_realtime add table public."order";
alter publication supabase_realtime add table public.order_item;
alter publication supabase_realtime add table public.payment;