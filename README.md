# Mini Wallet Web

React + TypeScript frontend for the Mini Wallet API (repository **mini-wallet-api**). You can
create and find wallets, fund them, pay merchants by card, transfer between wallets, browse the
paginated transaction history and run a reconciliation check.

## Prerequisites

| Tool | Version | Needed for |
|------|---------|-----------|
| Node.js | 20.19+ (built and tested on 26 LTS) | development, tests, build |
| npm | bundled with Node | dependencies |
| Mini Wallet API | running on `http://localhost:8080` | anything beyond the unit tests |
| Docker | recent | the container image (optional) |

The quickest way to run the API with no database setup is `./mvnw spring-boot:test-run` in
mini-wallet-api.

## Setup and run

```bash
npm ci                       # install exact locked dependencies
cp .env.example .env.local   # optional: only if your API is not on http://localhost:8080
npm run dev                  # http://localhost:5173
```

In development the browser talks only to Vite, which proxies `/api` to the backend
(`API_PROXY_TARGET`). Because there is a single origin, no CORS setup is needed.

### Docker

```bash
docker compose up --build    # http://localhost:5173, using the API on your machine's port 8080
```

The image builds the static app and serves it with unprivileged nginx. nginx proxies `/api` to
`API_UPSTREAM`, applies a strict Content-Security-Policy and security headers, and caches
fingerprinted assets for a year. To run API, database and web app together, use mini-wallet-api's
`docker compose --profile full up --build`.

## Environment variables

Vite embeds every `VITE_*` value in the JavaScript bundle, so **never put secrets here**.

| Variable | Where | Default | Meaning |
|----------|-------|---------|---------|
| `API_PROXY_TARGET` | `npm run dev` | `http://localhost:8080` | backend the dev server proxies `/api` to |
| `VITE_API_BASE_URL` | build time | empty | call the API on another origin directly instead of `/api` on this origin. Requires the API's `CORS_ALLOWED_ORIGINS` to include this app's origin |
| `API_UPSTREAM` | Docker run time | `http://api:8080` (image), `http://host.docker.internal:8080` (this compose file) | where nginx proxies `/api` |

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | dev server with hot reload |
| `npm test` | run the test suite once (Vitest + Testing Library, jsdom) |
| `npm run test:watch` | tests in watch mode |
| `npm run lint` | ESLint (TypeScript and React hooks rules) |
| `npm run typecheck` | strict TypeScript check |
| `npm run build` | type-check and build `dist/` |

## Tests

```bash
npm test
```

| Test | Covers |
|------|--------|
| `lib/money.test.ts` | amount validation (positive, 2 decimals, ≤ ₦1,000,000), exact kobo arithmetic, ₦ formatting |
| `lib/idempotencyKeys.test.ts` | when the Idempotency-Key is reused or renewed |
| `api/client.test.ts` | Problem Details parsing, network failures, which errors are retryable |
| `features/wallet-detail/DebitForm.test.tsx` | validation before sending, exact amount string, one request for two same-tick submits, same key on retry after a network failure, new key after a rejection |
| `features/wallets/CreateWalletForm.test.tsx` | duplicate username shown on the field, client validation, navigation on success |

The double-submit test fails if the in-flight guard in `useMoneyMovement` is removed.

## How it works

```
src/
├── api/          fetch wrapper (ApiError from Problem Details), typed endpoints, contract types
├── lib/          money (string/BigInt, never float), Idempotency-Key tracker, uuid, dates
├── hooks/        TanStack Query hooks, useMoneyMovement, useForm
├── components/   Button, TextField, SelectField, Alert, Card, Amount, Pagination, QueryState, …
└── features/
    ├── wallets/        list, create, find (by username or id)
    └── wallet-detail/  balance, fund / pay merchant / transfer forms, history, reconciliation
```

- **State:** server state lives in TanStack Query, with one key scheme in `hooks/queryKeys.ts`.
  After any money movement, success or failure, everything under `['wallets']` is invalidated,
  so balances, history and lists refresh together. Components hold only form and UI state.
- **Money is never a JavaScript number.** The API returns decimal strings. Input is validated
  and converted to canonical strings (`"1500.50"`) with a regular expression and `BigInt` kobo.
  Display formatting is done on the string.
- **Idempotency.** Every fund, debit or transfer submission carries an `Idempotency-Key`
  (`IdempotencyKeyTracker`):
  - After a **network error, timeout, 5xx or 409**, the outcome is unknown. Resubmitting the
    **same details** reuses the **same key**, so if the first attempt went through, the server
    replays it ("Already processed") instead of charging twice. The UI says so.
  - After a **definitive answer** (success or a 4xx such as insufficient funds), the key is
    retired, and the next submission is a new payment with a new key.
  - **Changing the details** always starts a new key.
- **Duplicate submissions.** A ref-based in-flight guard drops a second submit fired before React
  re-renders (for example Enter plus a click). The button also shows a spinner and is disabled
  while pending. Money movements are never retried automatically; the user sees the outcome and
  decides.
- **Validation** mirrors the API's rules for immediate feedback. Errors show once a field is
  touched or a submit is attempted. The server stays authoritative: its field errors (`errors[]`
  in the Problem Details) are shown on the matching fields.
- **Loading and failures.** Every query goes through `QueryState` (spinner, or error with
  "Try again"). Reads are retried only for transient failures. History keeps the current page
  visible while the next one loads.

## Assumptions

- No authentication: the API has none (it is out of scope for the exercise), so any wallet can
  be opened by id or username.
- Transfer recipients are picked from the wallet list, which is fine at this scale. A large
  deployment would search by username and confirm the recipient's name instead.
- Times are shown in Africa/Lagos, the same calendar the daily debit limit uses.
