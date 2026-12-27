alter table public.orders enable row level security;

drop policy if exists "orders are publicly insertable" on public.orders;
create policy "orders are publicly insertable"
on public.orders
for insert
to anon
with check (true);

drop policy if exists "only admins can view orders" on public.orders;
create policy "only admins can view orders"
on public.orders
for select
to authenticated
using ((auth.jwt() ->> 'email') = 'warthur28@gmail.com');

drop policy if exists "only admins can update orders" on public.orders;
create policy "only admins can update orders"
on public.orders
for update
to authenticated
using ((auth.jwt() ->> 'email') = 'warthur28@gmail.com')
with check ((auth.jwt() ->> 'email') = 'warthur28@gmail.com');

drop policy if exists "only admins can delete orders" on public.orders;
create policy "only admins can delete orders"
on public.orders
for delete
to authenticated
using ((auth.jwt() ->> 'email') = 'warthur28@gmail.com');
