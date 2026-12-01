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
four charts in a responsive grid below it. The shared sample dataset is generated
locally; no chart APIs are connected. The existing health check remains separate.

The 30/60/90-day filter applies to enquiry creation dates across all charts and
enquiry summary cards. User and organisation counts are fetched separately from
the server and do not change with the sample enquiry controls.
Trend grouping supports daily, weekly, and monthly views.
Refresh sample data generates another consistent dataset. The fixed sample
reference date is defined in `lib/dashboard/mock-enquiries.ts` to avoid hydration
differences. Product names are illustrative.

Won and lost count as closed; new, contacted, and quotation sent count as open.
Ageing excludes closed enquiries.
These are dashboard sample statuses; the backend schema is unchanged.

## Product, customer, and enquiry tables

`/products` and `/enquiries` use the existing shadcn Table, Select,
Input, Badge, Pagination, and Dialog components, with TanStack Table v9 for
sorting and pagination. The shared table implementation lives in
`components/records/`; feature columns and details stay in their feature folders.
Search, combined filters, page size selection, empty states, and detail dialogs
work locally. All records are dummy data; these pages make no API requests.

Fields follow the server schemas. Products include category/type, SKU, stock,
active status, timestamps, and separate prices for the five customer types.
Illustrative prices are displayed in INR. Enquiry table statuses follow the current backend enum:
New, In progress, Resolved, and Closed.

Enquiry UI records contain a `products` array. The table shows the count and
names; View lists every product, SKU, category, and type in one enquiry. Product
search and filtering match any item in that array. Guest and general enquiries
are also represented. The current backend still stores a single `productId`;
the multiple-product relation is UI-only until a future backend change. No APIs,
database schema changes, seeds, or migrations are included.

## Users, organisations, and verification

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
these are not fabricated. Verification actions are not implemented.
The product, enquiry, and order demos continue to use sample data.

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

Add endpoint keys under `APIS.server` or `APIS.zoho` in `constants/apis.ts`, then
use the matching `serverClient` or `zohoClient` in a feature service. Keep request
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
