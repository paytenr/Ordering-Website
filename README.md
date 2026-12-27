# Egg Ordering Website

## Links

- **Customer ordering:** https://ordering-website-ivory.vercel.app/
- **Admin dashboard:** https://ordering-website-ivory.vercel.app/admin
- **Local customer site:** http://127.0.0.1:5173/
- **Local admin dashboard:** http://127.0.0.1:5173/admin

## Admin login

- Email: `warthur28@gmail.com`
- Password: configured as the account password

The admin login is managed through Supabase Auth.

## Supabase setup

Create a `.env.local` file for local development:

```text
VITE_SUPABASE_URL=https://tkbicxipdzxfafghvevf.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
VITE_ADMIN_EMAIL=warthur28@gmail.com
```

Run [supabase/policies.sql](supabase/policies.sql) in the Supabase SQL Editor to allow:

- Customers to submit orders
- The admin account to view, update, and delete orders

## Local development

```powershell
npm install
npm run dev
```

## Production build

```powershell
npm run build
npm run lint
```

The Vercel production variables are:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_ADMIN_EMAIL`

Vercel routing for `/admin` is configured in [vercel.json](vercel.json).
