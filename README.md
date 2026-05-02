# Clover OAuth Demo

Demo app built with Next.js App Router to integrate with Clover POS using OAuth 2.0.

Purpose of this project:
- Merchant OAuth authorization
- Inventory retrieval
- Order creation with Clover line items
- Hosted checkout payment link generation

This README reflects the current implementation and project decisions documented in `CLAUDE.md`.

## Tech stack and key decisions

- Next.js 16 (App Router)
- React 19
- Tailwind CSS v4 (CSS-native config in `src/app/globals.css`, no `tailwind.config.js`)
- shadcn/ui base-nova style using `@base-ui/react` (not Radix)
- Zod v4 for request/response validation
- Session in httpOnly cookie (`clover_session`) using base64-encoded JSON (demo-only, not encrypted)
- Package manager: pnpm

UI and design system decisions:
- Obseqia design tokens live in `src/app/globals.css`
- Geist and Geist Mono typography
- Lucide icons
- Badge variants and table conventions are standardized in shared UI components

## Quick start

1. Install dependencies

```bash
pnpm install
```

2. Create local env file

```bash
cp .env.example .env.local
```

3. Fill required environment variables in `.env.local`

4. Start development server

```bash
pnpm dev
```

Open http://localhost:3000.

## Scripts

```bash
pnpm dev    # Start local dev server
pnpm build  # Production build (includes TypeScript checks)
pnpm start  # Start production server
pnpm lint   # ESLint (flat config, v9)
```

Note: no test framework is configured in this repository.

## Environment variables

Required variables (`.env.local`):

| Variable | Used for |
|---|---|
| `CLOVER_APP_ID` | OAuth `client_id` |
| `CLOVER_APP_SECRET` | OAuth `client_secret` (server-only) |
| `CLOVER_OAUTH_BASE` | Clover OAuth domain (authorize + v1 token endpoint) |
| `CLOVER_API_BASE` | Clover REST API base (v2 token/refresh, merchants/items/orders, checkout service path used by this app) |
| `CLOVER_CHECKOUT_BASE` | Hosted checkout base (kept for checkout client helper) |
| `NEXT_PUBLIC_BASE_URL` | This app public URL used in `redirect_uri` |

Sandbox defaults from `.env.example`:
- `CLOVER_OAUTH_BASE=https://sandbox.dev.clover.com`
- `CLOVER_API_BASE=https://apisandbox.dev.clover.com`
- `CLOVER_CHECKOUT_BASE=https://scl-sandbox.dev.clover.com`
- `NEXT_PUBLIC_BASE_URL=http://localhost:3000`

Register this redirect URI in Clover Developer Dashboard:
- `http://localhost:3000/api/auth/callback`

## Architecture

Data flow pattern:

```text
Server Components (dashboard pages) -> cloverFetch() directly
Client Components (OrderForm, CheckoutButton) -> /api/clover/* -> Route Handlers -> cloverFetch()
```

Server-rendered dashboard pages call Clover from the server.
Client components call internal API routes, so browser code does not call Clover directly.

### Route map

```text
src/proxy.ts                          # Proxy/middleware-style guard and OAuth forwarding
src/app/
	page.tsx                            # Landing page with connect CTA
	api/auth/
		clover/route.ts                   # GET  -> redirect to Clover authorize URL
		callback/route.ts                 # GET  -> code exchange + session cookie
		refresh/route.ts                  # POST -> refresh access token
		logout/route.ts                   # POST -> clear session
	api/clover/
		items/route.ts                    # GET  -> proxy items API
		orders/route.ts                   # POST -> create order and line items
		checkout/route.ts                 # POST -> create hosted checkout
	dashboard/
		page.tsx                          # Overview
		layout.tsx                        # Dashboard shell
		items/page.tsx                    # Inventory table
		orders/page.tsx                   # Order list (fresh fetch)
		orders/new/page.tsx               # New order flow
		orders/[id]/page.tsx              # Order detail + checkout link
```

## OAuth flow

1. `GET /api/auth/clover` redirects to Clover authorization.
2. Clover redirects to `GET /api/auth/callback?code=...&merchant_id=...`.
3. `src/proxy.ts` also forwards marketplace installs from `/?code=...` to the callback route.
4. Callback tries v1 token exchange first (`GET {CLOVER_OAUTH_BASE}/oauth/token?...`).
5. If v1 fails, callback falls back to v2 token exchange (`POST {CLOVER_API_BASE}/oauth/v2/token`).
6. Session cookie is set and user is redirected to `/dashboard`.
7. `POST /api/auth/refresh` refreshes tokens with `POST {CLOVER_API_BASE}/oauth/v2/refresh`.

Merchant ID source priority in callback:
- `token.merchant_id ?? merchant_id query param ?? ""`

## Clover behavior notes

- Prices are in cents (integers).
- Tax rates are basis points (for example `8000` = `8%`).
- Order payment status should use `paymentState` when available, then `state`.
- To receive `paymentState`, requests include `?expand=payments`.
- `PAYMENTS_R` permission must be enabled in Clover app settings to get payment data.
- Order list/detail pages disable revalidation (`revalidate = 0`) to show fresh status.
- Clover sandbox expects the v1 token endpoint for OAuth exchange.
- Refresh tokens are single-use in Clover, so refreshed values should be persisted.

## Order creation behavior

Line items are added sequentially. Clover requires one POST per unit, so quantities greater than 1 become multiple line-item requests.

## Development notes

- This project uses `src/proxy.ts` for request matching/guard logic on `/` and `/dashboard/*`.
- If no `clover_session` cookie exists, dashboard routes redirect to `/`.
- Session cookie is demo-friendly and not encrypted. Do not use this strategy as-is for production secrets.
