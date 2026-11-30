# TinaCMS setup — Admin Panel

## Scope
This TinaCMS workspace is a separate editorial area for internal help articles and operations playbooks. The existing React admin login, Supabase Auth, MFA, and operational data screens remain unchanged.

TinaCMS is not the admin identity provider for Supabase and does not grant database permissions. Admin actions must continue to be authorized by server-side checks and Supabase RLS.

## TinaCloud connection
Create a separate TinaCloud project connected to this admin repository. Configure these Vercel and local environment variables:

- `NEXT_PUBLIC_TINA_CLIENT_ID` — TinaCloud project Client ID.
- `TINA_TOKEN` — read-only content token for build-time content access.

Set the TinaCloud base branch to `main`. Use reviewed feature branches for content changes. The editor is built at `/cms/index.html` to avoid colliding with the existing admin application route.

## Local setup
Use Node.js 22 or newer. Run `npm install`, configure the variables in `.env`, then run `npm run dev`. Open `/cms/index.html`. For local-only builds without TinaCloud credentials, use `npm run build:local`.

The first TinaCMS dev/build run generates `tina/tina-lock.json`; commit the generated file after reviewing it.

## Content restrictions
Do not store customer personal information, partner KYC documents, payment information, API keys, passwords, or secrets in TinaCMS. Do not use this editorial CMS for services, prices, packages, add-ons, coupons, bookings, payments, refunds, commissions, wallets, or other transactional records. Those remain in Supabase and trusted server workflows.
