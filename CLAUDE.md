# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev          # Start dev server on port 3000
pnpm build        # Production build (TypeScript check + bundle)
pnpm lint         # ESLint (flat config, v9)
```

No test framework is configured.

## Architecture

This is a Next.js 15 (App Router) demo that integrates with the Clover POS API via OAuth 2.0. Its purpose is to demonstrate: merchant OAuth authorization, inventory retrieval, order creation, and hosted checkout payment link generation.

### Key Technical Choices

- **shadcn/ui "base-nova" style** — uses `@base-ui/react`, NOT Radix. Composition uses the `render` prop (`<Button render={<Link href="..." />}>`), not `asChild`. Buttons that render as links also need `nativeButton={false}`.
- **Tailwind CSS v4** — no `tailwind.config.js`; all config lives in `src/app/globals.css` via CSS-native API.
- **Zod v4** — all Clover API types defined and validated in `src/lib/clover/schemas.ts`.
- **React 19** — `params` and `searchParams` in page components are Promises (must be awaited).
- **Session**: base64-encoded JSON in an httpOnly cookie (`clover_session`). Not encrypted — demo only.
- **Package manager**: pnpm (never npm).

### Data Flow Pattern

```
Server Components (dashboard pages) → cloverFetch() directly
Client Components (OrderForm, CheckoutButton) → fetch("/api/clover/*") → Route Handler → cloverFetch()
```

Dashboard pages call the Clover API directly as server-side fetches. Client components call internal API routes which proxy to Clover — the browser never contacts Clover directly.

### Route Map

```
src/proxy.ts                          # Middleware (replaces middleware.ts)
src/app/
  page.tsx                            # Landing — "Connect with Clover"
  api/auth/
    clover/route.ts                   # GET  → redirect to Clover OAuth
    callback/route.ts                 # GET  → code exchange + set cookie
    refresh/route.ts                  # POST → refresh access token silently
    logout/route.ts                   # POST → clear cookie
  api/clover/
    items/route.ts                    # GET  → proxy /v3/merchants/{id}/items
    orders/route.ts                   # POST → create order + add line items
    checkout/route.ts                 # POST → invoicingcheckoutservice checkout
  dashboard/
    page.tsx                          # Overview: merchant info + refresh token button
    layout.tsx                        # Sidebar shell
    items/page.tsx                    # Inventory table
    orders/page.tsx                   # Orders list (newest first)
    orders/new/page.tsx               # Create order form
    orders/[id]/page.tsx              # Order detail + checkout link
```

### Two Clover Base URLs

- `CLOVER_API_BASE` → REST API (items, orders, merchants, token exchange, token refresh) — uses `cloverFetch()`
- `CLOVER_CHECKOUT_BASE` → Hosted Checkout service — uses `cloverCheckoutFetch()`, which additionally sends the `X-Clover-Merchant-Id` header

### OAuth Flow

**Always use v2 endpoints** — never fall back to v1. All token operations (exchange, refresh) must use the v2 API.

1. `GET /api/auth/clover` → redirects to Clover authorization page
2. Clover redirects to `GET /api/auth/callback?code=...&merchant_id=...`
   - Also handles marketplace installs that redirect to `/?code=...` via `src/proxy.ts`
3. Callback exchanges code using **v2 endpoint only**: `POST /oauth/v2/token` on `CLOVER_API_BASE`
4. Token stored in session cookie, redirect to `/dashboard`
5. `POST /api/auth/refresh` uses the stored `refresh_token` to silently obtain a new access token via `POST CLOVER_API_BASE/oauth/v2/refresh` — no redirect needed

`merchant_id` comes from both the callback query param and the token response body — the code uses `token.merchant_id ?? queryParam ?? ""`.

### Order Creation

Line items are added individually via sequential POST calls — Clover's API requires one POST per unit (no quantity field). Items with quantity > 1 result in multiple POST calls.

### Order Status

Orders have two status fields:
- `state` — operational status (e.g. `"open"`), does **not** change after payment
- `paymentState` — payment status (e.g. `"PAID"`), updates after checkout completes

The UI displays `paymentState ?? state`. To get `paymentState` from the API, the request **must** include `?expand=payments` — without it, the field is omitted. This requires the **PAYMENTS_R** permission to be enabled in the Clover Developer Dashboard app settings.

Order detail and order list pages use `export const revalidate = 0` to always fetch fresh data.

## Design System

This project uses the **Obseqia Design System**. All tokens are in `src/app/globals.css`.

- **Font**: Geist (via `next/font/google`), Geist Mono for metadata/IDs
- **Primary**: `#37618E` (steel blue). Hover: `#2D5278`. Soft bg: `#E5EDF7` (`--primary-soft`)
- **Brand orange**: `#F58F1E` — logo/wordmark accent only, never UI elements
- **Surfaces**: `--bg-canvas: #F8F9FF`, `--bg-sidebar-outer: #F2F3FA`, `--bg-elevated: #ECEEF4`
- **Elevation**: `--elev-1` through `--elev-5` (layered navy-tinted shadows). Always pair with 1px `--border-soft` hairline.
- **Radius**: `--radius: 10px` base. Buttons/inputs: 10px. Cards: 12px. Modals: 8px.
- **Buttons**: 40px tall, weight 600, sentence-case, 10px radius. No pill shape, no uppercase.
- **Badge variants**: `default`, `secondary`, `neutral`, `primary`, `success`, `info`, `warning`, `error`, `destructive`
- **Icons**: Lucide only — 1.5px stroke, 16–18px. No Material Icons.
- **Tables**: Grid layout, monospace uppercase headers, `tabular-nums` on numeric columns, `rgba(248,249,255,0.6)` row hover.

## Environment Variables

All required in `.env.local` (see `.env.example`):

| Variable | Used For |
|---|---|
| `CLOVER_APP_ID` | OAuth client_id |
| `CLOVER_APP_SECRET` | OAuth client_secret (server-only) |
| `CLOVER_OAUTH_BASE` | Authorization page + v1 token endpoint base |
| `CLOVER_API_BASE` | REST API + v2 token + refresh endpoint base |
| `CLOVER_CHECKOUT_BASE` | Hosted Checkout base URL |
| `NEXT_PUBLIC_BASE_URL` | This app's URL (for redirect_uri) |

Sandbox values: `CLOVER_OAUTH_BASE=https://sandbox.dev.clover.com`, `CLOVER_API_BASE=https://apisandbox.dev.clover.com`.
Register `http://localhost:3000/api/auth/callback` as the redirect URI in the Clover Developer Dashboard.

## Clover API Notes

- All prices are in **cents** (integers). Display with `formatCurrency()` from `src/lib/clover/format.ts`.
- Tax rates use basis points (8000 = 8%).
- `?expand=payments` requires **PAYMENTS_R** permission in the app's Clover Developer Dashboard settings.
- Always use **v2 endpoints** for all Clover authentication and resource access (`/oauth/v2/token`, `/oauth/v2/refresh`). Never use v1 endpoints.
- Refresh tokens are **single-use** — save the new refresh token returned on each refresh call.
- For documentation, use context7 MCP with library ID `/websites/clover_dev`.
