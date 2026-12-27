# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## Admin dashboard

The protected admin page is available at `/admin`. It uses Supabase Auth and is restricted to the email in `VITE_ADMIN_EMAIL`.

Create a `.env.local` file with:

```text
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_ADMIN_EMAIL=mom@example.com
```

Create the admin user in Supabase Authentication, then add these policies and realtime access for the existing `orders` table:

```sql
alter table public.orders enable row level security;

create policy "orders are publicly insertable"
on public.orders
for insert
to anon
with check (true);

create policy "only admins can view orders"
on public.orders
for select
to authenticated
using ((auth.jwt() ->> 'email') = 'mom@example.com');

create policy "only admins can update orders"
on public.orders
for update
to authenticated
using ((auth.jwt() ->> 'email') = 'mom@example.com')
with check ((auth.jwt() ->> 'email') = 'mom@example.com');

create policy "only admins can delete orders"
on public.orders
for delete
to authenticated
using ((auth.jwt() ->> 'email') = 'mom@example.com');
```

In Supabase, replace `mom@example.com` in the SQL policies with the same address used for `VITE_ADMIN_EMAIL`. Enable Realtime for the `orders` table from Supabase Database > Publications if live updates are desired.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
