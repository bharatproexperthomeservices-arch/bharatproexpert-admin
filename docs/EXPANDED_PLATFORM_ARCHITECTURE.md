# Bharat Pro Expert — Expanded TinaCMS + Business Control Architecture

Status: approved architecture; implementation is isolated on `feature/expanded-tinacms-business-control`.
Production merge and deployment are explicitly out of scope until the owner separately approves them.

## 1. Architecture decision

Use two complementary systems with distinct responsibilities:

- **TinaCloud / TinaCMS:** Git-backed editorial content, media references, SEO, homepage sections, promotional copy, FAQs, policies, and other non-transactional page content.
- **Supabase:** operational source of truth for users, customer profiles, service catalogue, prices, packages, add-ons, serviceability, bookings, payments, refunds, partners, hubs, commissions, payouts, ledgers, permissions, and audit events.
- **Customer Website:** existing HTML/CSS/JavaScript SPA remains the customer experience. Integrate incrementally; do not redesign or replace its current booking journey.
- **Admin Panel:** existing React + Vite application becomes the authenticated operations console. It must not treat client-side visibility as authorization.
- **Server APIs / database functions:** trusted boundary for price calculation, booking creation, payment verification, refunds, dispatch, privileged writes, and publishing.

TinaCMS is not a payment engine, transactional database, identity provider, or replacement for Supabase RLS.

## 2. Current repository findings to resolve

The customer repository currently contains a Vite-built vanilla JavaScript SPA, Express/serverless API handlers, Supabase Auth client integration, server-side Razorpay/Cashfree order handlers, a hard-coded server pricing catalogue, a Prisma schema, and two SQL migration files.

The admin repository is a React 18 + Vite 6 application with Supabase password authentication and TOTP MFA. Its operational sections are presently placeholders and it has no TinaCMS configuration or CI workflow.

Known integration risks:
- Customer catalogue overrides read `bpe_admin_catalog` from browser localStorage; this is not a shared or trusted publishing mechanism.
- Customer service data exists in `js/data.js` and duplicated deploy assets under `public/js/`; these copies must be reconciled before any build pipeline changes.
- The payment catalogue is maintained separately in `api/pricing-catalog.js`; it can drift from the customer catalogue.
- Customer code inserts bookings directly through the browser Supabase client. The live schema and RLS policies have not been verified from repository migrations.
- Razorpay verification currently checks a client-returned signature but does not visibly bind the verified payment to a persisted server-created order, expected amount, authenticated customer, and one-time booking state.
- Cashfree verification queries the provider for order/payment state, but order-to-booking ownership and idempotent booking finalization still need a persisted server-side record.
- The SQL migration creates `notify_requests` only if absent, but an earlier migration already creates a different shape of that table. Its later index expects columns that may not exist.
- The SQL partner table shape differs from the Prisma `Partner` model. The two schema authorities must be reconciled before migration.
- Admin authorization includes a Vite environment email allowlist. Vite variables are public client configuration, so privileged authorization must be enforced through trusted server-side role claims and database policies instead.
- The actual Supabase project identity, deployed schema, RLS policies, provider configuration, and Vercel environment settings cannot be inferred from placeholder files.

## 3. Data ownership and boundaries

| Domain | Source of truth | Admin capability |
|---|---|---|
| Pages, hero, banners, FAQs, SEO, policies | TinaCloud Git content | Edit, preview, propose PR, publish after approval |
| Categories, services, packages, add-ons, prices | Supabase | CRUD through validated admin APIs/RPCs |
| Customer identity and addresses | Supabase Auth + protected tables | Restricted support access; no unrestricted browsing |
| Bookings and booking snapshots | Supabase | Operational status actions with audit trail |
| Payments, refunds, commissions, payouts, ledger | Supabase + verified gateway records | Read and controlled state transitions; append-only financial history |
| Partners, KYC status, hubs, zones, dispatch | Supabase | Approval, assignment, dispatch, suspension with audit |
| Admin roles and permissions | Server-managed Supabase app metadata / trusted role tables | Super Admin only; never client-only checks |
| Secrets | Vercel/server environment or secret manager | Never readable from browser or Git |

## 4. Required business invariants

1. Server recalculates every quote from active canonical catalogue records; never trusts client prices, discounts, tax, or totals.
2. Booking creation and payment finalization are transactional and idempotent.
3. A booking stores an immutable price snapshot: service, package, add-ons, quantity, tax, discount, fees, currency, and final amount.
4. Catalogue edits affect new quotes only; existing bookings retain their snapshots.
5. A booking is not marked paid from a browser callback. Verify provider state server-side and persist provider IDs, amount, currency, status, timestamps, and idempotency keys.
6. Refunds, wallet movements, commissions, payouts, and ledger entries are append-only; corrections use compensating entries.
7. Customers can access only their own records; partners only their own profile, assigned work, schedule, and permitted wallet data; hub managers only assigned hub/zone scope.
8. Admin actions require server-verified role/permission checks and create audit records.
9. Partner applications remain Pending until reviewed, approved, and assigned to a hub/service area.
10. Publishing follows Draft → Preview → PR → Review → explicit approval → Publish. Rollback creates a new reviewed version; it does not erase history.
11. Payment credentials and Supabase service-role credentials remain server-only.
12. Existing customer-facing design, service content, prices, cart, booking, and checkout are preserved unless a separately reviewed change explicitly authorizes a change.

## 5. TinaCMS scope

Create separate TinaCloud configurations/projects for the two repositories, subject to owner-controlled TinaCloud setup:
- Customer repository: homepage editorial content, banners, page sections, how-it-works, FAQs, About, contact copy, policies, SEO, and media metadata.
- Admin repository: admin help text, operational playbooks, support macros, internal documentation, and any approved editorial configuration needed by the console.

Do not store operational prices, booking states, payment status, personal data, KYC documents, wallet balances, or secrets in Tina content.

Tina content changes must be committed on feature/editorial branches and reviewed through pull requests. Scheduled publication requires a separately secured scheduler/automation; do not assume TinaCloud alone provides the complete scheduling workflow.

## 6. Business Control System modules

- Overview and analytics
- Booking search, detail, lifecycle, reschedule/cancel workflows
- Customers and privacy-scoped support tools
- Partner applications, KYC review, approvals, hub/zone/service-area assignment
- Partner availability, dispatch queue, reassignment, job progress
- Service categories, services, packages, add-ons, pricing, taxes, fees
- Coupons and promotion rules with limits and audit
- Payment gateway health/configuration (non-secret metadata only), payment reconciliation, refunds
- Partner commissions, wallets, payouts, immutable ledger
- Hubs, zones, pincodes, serviceability
- Team, roles, permissions, MFA and session controls
- Reports, exports, notifications, support tickets
- Website content publishing/version history/rollback
- Audit logs and system settings

## 7. Implementation phases and gates

**Phase 0 — Read-only verification**
- Confirm both repositories' default branches, current files, duplicate deploy assets, build scripts, and workflows.
- Obtain the non-secret Supabase project reference and verify the live schema/RLS/migrations through an authorized project connection or owner-run schema export.
- Confirm whether both repositories target the same Supabase project.
- Confirm Vercel project root/build/output settings without changing production configuration.
- Inventory payment gateway configuration without requesting or exposing secrets.

**Phase 1 — Foundations**
- Establish a single documented schema/migration authority; reconcile Prisma and SQL.
- Add CI/build checks to the admin repo and strengthen customer CI.
- Define shared data contracts, roles, permission matrix, audit schema, and environment variable documentation.
- Replace browser-side admin allowlist as an authorization source.

**Phase 2 — Secure operational backend**
- Implement catalogue and pricing APIs/RPCs, quote versioning, booking snapshots, idempotent payment records, provider verification, and audit events.
- Add RLS tests and server authorization tests before enabling admin writes.
- Reconcile payment and booking state machines.

**Phase 3 — Admin operations**
- Connect each console module to real Supabase data through authorized services.
- Implement role-scoped workflows and approval controls.
- Keep financial history immutable.

**Phase 4 — TinaCMS**
- Add Git-backed content models and preview workflow to each repository.
- Integrate customer page content without altering booking/payment code paths.
- Add approved publish/rollback automation with protected branch rules.

**Phase 5 — Verification and handoff**
- Run unit, integration, RLS, payment sandbox, accessibility, and production-build checks.
- Open reviewable PRs only; report exact changed files, tests, limitations, and deployment prerequisites.
- No merge, production deployment, or live schema application without separate owner approval.

## 8. Immediate blockers / owner inputs

Before connecting to the real Supabase database, provide either:
- the non-secret Supabase project URL/project reference for the customer and admin environments and confirm whether they are the same project; or
- an owner-generated schema-only SQL dump including table definitions, constraints, indexes, RLS policies, functions, and migration history.

Never send service-role keys, database passwords, payment secrets, OTPs, or private customer data in chat. Configure secrets directly in the hosting/provider dashboard.

## 9. Release controls

All work stays on `feature/expanded-tinacms-business-control` in each repository. Pull requests target `main` for review only. Do not merge, enable production auto-publishing, change Vercel production settings, apply live migrations, or deploy production until the owner explicitly approves that exact action.
