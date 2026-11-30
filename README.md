# BharatProExpert Admin

A separate Vite + React admin workspace for `admin.bharatproexpert.com`.

## Local development
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Set `VITE_ADMIN_EMAILS` to a comma-separated list of approved administrator emails, or set `app_metadata.role=admin` for the user from a trusted server-side process.
6. Run `npm run dev`.

## Vercel
Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.

## Security and current scope
- Authentication uses Supabase Auth password sign-in.
- There is no public sign-up or browser-side service-role key.
- Admin authorization requires either a server-managed Supabase `app_metadata.role=admin` claim or an email in `VITE_ADMIN_EMAILS`.
- Dashboard metrics and operational sections are UI scaffolding only. No live customer, booking, partner, payment or service data is queried until the existing Supabase schema, relationships and Row Level Security policies are reviewed and connected.
- Do not expose `SUPABASE_SERVICE_ROLE_KEY` or payment secrets in Vite variables.
