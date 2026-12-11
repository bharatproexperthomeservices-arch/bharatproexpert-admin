# BharatProExpert Admin

A separate Vite + React admin workspace for `admin.bharatproexpert.com`.

## Local development
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
6. Run `npm run dev`.

## Vercel
Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.

## Security and current scope
- Authentication uses Supabase Auth password sign-in.
- There is no public sign-up or browser-side service-role key.
- Admin authorization is checked against the authenticated user's own row in the Supabase `admin_users` table. The browser-exposed email allowlist is not used.
- The login screen adds a five-failure, 15-minute browser-local cooldown as a convenience safeguard. This is not a substitute for server-side rate limiting; Supabase Auth's platform limits remain authoritative.
- Dashboard metrics and operational sections are UI scaffolding only. No live customer, booking, partner, payment or service data is queried until the existing Supabase schema, relationships and Row Level Security policies are reviewed and connected.
- Do not expose `SUPABASE_SERVICE_ROLE_KEY` or payment secrets in Vite variables.
