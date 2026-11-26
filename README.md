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
components/health/         Server health UI
components/ui/             Shared UI primitives
constants/apis.ts          Endpoint paths grouped under server and zoho
env.ts                     Collects and validates environment variables
lib/axios/clients.ts       Shared serverClient and zohoClient instances
services/server/health.ts  Server health request using the shared client
validations/               Zod schemas and inferred types
```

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
