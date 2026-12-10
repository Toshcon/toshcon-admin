# Toshcon admin

Next.js admin with shared Axios clients and Zod validation.

## Local development

```bash
npm install
cp .env.example .env
npm run dev
```

Run the backend separately with `npm run dev` from `../server`. It listens on
port `4000` by default; admin runs at `http://localhost:3000`.
The home page calls `GET /health` and displays the returned `healthy` status,
with loading, error, and retry states.

## Structure

```text
app/                       Pages and layouts
app/(dashboard)/           Shared sidebar layout and admin pages
app/auth/                  Authentication pages without the sidebar
components/dashboard/      Enquiry charts and dashboard controls
components/health/         Server health UI
components/layout/         Admin sidebar using shadcn components
components/records/        Shared table controls and record detail dialogs
components/products/       Product columns, filters, and detail view
components/users/          User columns, filters, and detail view
components/organisations/  Organisation columns, filters, and detail view
components/user-requests/  Verification request columns, filters, and details
components/enquiries/      Enquiry columns and multiple-product detail view
components/orders/         Orders table and complete order detail view
components/ui/             Shared UI primitives
constants/apis.ts          Endpoint paths grouped under server and zoho
env.ts                     Collects and validates environment variables
lib/axios/clients.ts       Shared serverClient and zohoClient instances
lib/dashboard/             Mock enquiries and pure analytics calculations
lib/records/               Related dummy products, customers, and enquiries
services/server/health.ts  Server health request using the shared client
types/dashboard.ts         Enquiry and analytics types
types/records.ts           Schema-aligned table record types
types/orders.ts            UI-only order, item, address, and payment types
validations/users.schema.ts API response schemas and inferred user/organisation types
validations/               Zod schemas and inferred types
```

## Dashboard charts

The dashboard uses the shadcn chart component with Recharts for the enquiry
trend, status, top 10 products, all five customer types (including Other), and
open-enquiry ageing. The trend spans the full dashboard width, with the other
four charts in a responsive grid below it. All charts and enquiry summary cards
load database aggregates from `GET /api/admin/enquiries/analytics`, forwarded to
the admin-only server endpoint `GET /api/v1/enquiries/analytics`.
The existing health check remains separate.

The 30/60/90-day filter applies to enquiry creation dates across all charts and
enquiry summary cards, including ageing. Ranges include today and use India
calendar dates (`Asia/Kolkata`). Trend grouping supports daily, weekly (Monday
start), and monthly views, including zero-count buckets. Refresh reloads saved
data; filter changes cancel obsolete requests. Loading, empty, error and retry
states are provided.

Statuses match the backend: New and In progress are open; Resolved and Closed
are excluded from ageing. Products are ranked by distinct enquiry count,
including each item in multi-product enquiries and legacy single-product links.
Quantity does not increase enquiry counts. Customer segments use the customer's
current account type; guest/deleted customers appear as Unknown when present.

## Product, customer, and enquiry tables

`/products` and `/enquiries` use the existing shadcn Table, Select,
Input, Badge, Pagination, and Dialog components, with TanStack Table v9 for
sorting and pagination. The shared table implementation lives in
`components/records/`; feature columns and details stay in their feature folders.
Search, combined filters, page size selection, empty states, and detail dialogs
are shared across the tables. The Enquiries tab fetches saved customer enquiries
through the authenticated `/api/admin/enquiries` proxy. Refresh reloads the list;
loading, empty, error, and retry states are provided.

Fields follow the server schemas. Products include category/type, SKU, stock,
active status, timestamps, and separate prices for the five customer types.
Illustrative prices are displayed in INR. Enquiry table statuses follow the current backend enum:
New, In progress, Resolved, and Closed.

Enquiry UI records contain a `products` array. The table shows the count and
names; View lists every product, quantity, SKU, category, and type in one enquiry,
alongside the customer's contact details and message. Product search and filtering
match any item in that array. Search follows the Users table: select a field,
then enter text or choose a value for status, product, or customer source.
Changing the search field resets its value; Clear filters resets the search.
The server persists multiple products in
`enquiry_items` and retains legacy single-product and general enquiries. Apply
the server's `0005_enquiry_items` migration before using the live Enquiries tab.

## Users, organisations, and verification

### Admin authentication and API access

Sign in at `/auth/login` using an existing, email-verified Cognito account.
The server validates token signature, expiry, pool and client, then reads the
verified email from Cognito. Only emails in the server's comma-separated
`ADMIN_EMAILS` setting can access admin. An organisation's `admin` membership
role does not grant platform admin access.

Set `AUTH_SECRET` to at least 32 random characters in the admin environment.
Admin sessions use encrypted HttpOnly cookies and expire with the Cognito
access token (at most one hour). MFA and required-password challenges use the
same sign-in form. The dashboard layout requires a valid admin session before
showing protected pages.

Browser requests use `adminClient` and `APIS.admin` through `/api/admin/*`.
This server-side proxy reads the session cookie and adds the Cognito bearer
token when contacting Express. Backend `serverClient` is server-only. Tokens
are not sent to browser JavaScript or stored in local storage. The proxy
forwards only explicitly allowed routes and methods, preserves category filters,
and requires the same origin for writes. File previews/downloads redirect to
signed S3 URLs after the API checks admin access; uploads continue directly to S3.

Express applies Cognito authentication and the email allowlist middleware to
users, organisations, products, categories, product types, product file reads,
image/document upload signing, and `/api/v1/admin/health`. Anonymous calls return
401; valid non-admin callers return 403. Dealer GST signing and certificate
submission retain their own authenticated dealer/ownership checks. `/health`
remains a separate operational probe; the admin panel uses the protected probe.

User (`/user`), User request (`/user/requests`), and Organisation
(`/organisations`) have separate sidebar links in the same group. These pages fetch real records through the shared Axios client,
API constants, response validation, and `services/server/users.ts`.

- `GET /api/v1/users` returns users with their nullable linked organisation.
- `GET /api/v1/organisations` returns all organisations, including those without users.

`/user` displays the user table; `/organisations` displays the organisation
table. Each page fetches only its own records through a dedicated service. Both
tables support search, filters, sorting, pagination, and detail dialogs. User details include account/email/mobile
verification, organisation membership and role, and loyalty points. Organisation
details include GST, contact details, address, verification, and active status.
The homepage shows live user, verified-user, pending-verification, and organisation
counts. Loading, errors with Retry, refresh, and empty datasets are supported.

`/user/requests` lists users with `isAccountVerified = false`. The current schema
does not record request submission dates, messages, or approval/rejection history;
these are not fabricated. User details allow approval or return to pending.
Organisation details include the dealer GST certificate review and approval.
Reviewers can reject requests with a required reason, return them to pending, or
approve them. Rejected requests have their own table status/filter. The reason is
visible on the organisation dashboard and in rejection mail. SES delivery failure
is shown separately from the saved decision, with a retry control in the review.
New GST submissions reset organisation approval to pending. Orders and the
dashboard enquiry charts continue to use sample data; the Enquiries tab uses
saved customer submissions.

## Orders table

`/orders` uses the same searchable, sortable, filterable, paginated shadcn table
as the other record pages. Filters cover order status, payment status, and
customer type. Search includes the order reference, customer, all product names
and SKUs, payment references, and tracking numbers.

View opens the order summary, customer information, purchased products and
quantities, unit and line prices, subtotal, discount, shipping, tax, grand total,
billing/shipping addresses, payment information, and delivery tracking details.
`lib/records/mock-orders.ts` builds 24 dummy orders from the existing customer
and product fixtures, using customer-specific prices and integer-paise totals.
Charges and addresses are illustrative. No order schema, API, checkout, payment,
shipping integration, or database changes are included.

## Environment

Next.js loads `.env`. `env.ts` explicitly collects the needed variables, validates
them together with `validations/env.schema.ts`, and exports a frozen, typed `env`.
All consumers must import this export instead of reading `process.env` directly.
Add future variables to the schema, `env.ts`, and `.env.example`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SERVER_BASE_URL` | Backend base URL, locally `http://localhost:4000`. |
| `NEXT_PUBLIC_ZOHO_BASE_URL` | Zoho API base URL; adjust the example for your account's region. |

Both variables are required and must be HTTP(S) URLs. These public URLs are
bundled at build time; restart development or rebuild after changing them.
Never place credentials or Zoho OAuth tokens in `NEXT_PUBLIC_` variables.
Only the Zoho client and endpoint namespace are prepared; no authenticated Zoho
integration is implemented yet.

## Adding requests

Add admin endpoint keys under `APIS.admin` in `constants/apis.ts`, add their
supported method/path to the session proxy allowlist, and use `adminClient` in a
feature service. All backend admin routes must apply both Cognito authentication
and the admin email allowlist. Keep request
logic out of UI components and Zod schemas in `validations/`, exported through
`validations/index.ts`. The health service demonstrates response validation.

For a different admin origin, set `ADMIN_ORIGIN` in the backend `.env` so its
CORS configuration allows the browser requests. If the backend port changes,
update its `PORT` and admin's `NEXT_PUBLIC_SERVER_BASE_URL` together.

```bash
npm run lint
npx tsc --noEmit
npm run build
```
# toshcon-admin
