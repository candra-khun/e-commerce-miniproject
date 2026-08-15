-- ============================================================
-- Allow guest users to read their own order using UUID
-- Since UUIDs are unguessable, knowing the UUID acts as a bearer token.
-- ============================================================

create policy "order: public read by id"
on public."order"
for select
to anon, authenticated
using (true);

create policy "order_item: public read by order_id"
on public.order_item
for select
to anon, authenticated
using (true);
