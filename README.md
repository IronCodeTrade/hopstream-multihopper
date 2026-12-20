# HopStream

**Routed Solana payouts powered by [MultiHopper](https://multihopper.com).** HopStream is a Next.js dashboard + API for teams that pay many people on Solana: payroll, creator and affiliate payouts, launch distributions and treasury movements.

## Features
- **One-Payment Multi-Send** — pay up to **255 recipients** from one funding, imported from CSV (`wallet,amount,label`) with per-row validation.
- **Discreet Single** — split one transfer into **2–32 tranches** that sum exactly, with Self, **Exchange deposit** or **Custody** delivery modes.
- **Hop Library & Route Templates** (MultiHopper v1) — reusable routes, 3–10 hops, duplicate/limit checks (MH_022 / MH_023).
- **Revenue KPIs** — qualifying-volume progress toward the $100,000 campaign threshold and integrator revenue (0.25% = $2,500 per $1M).
- **HMAC-SHA256 webhooks** — timestamped, constant-time verified, replay window 5 min.
- **RPC simulation** — `simulateTransaction` against a configured Solana RPC before broadcasting.
- **Sandbox Mode** — with no API key every endpoint returns deterministic mock data, so the app can be demoed safely.
- Solana Wallet Adapter (Phantom, Solflare).

## API
| Method | Path | Purpose |
|---|---|---|
| GET | /api/health | Status + mode |
| POST | /api/estimate | Fee estimate (`amount, hops, legs`) |
| POST | /api/multisend | Prepare Multi-Send (`source, csv, hops`) |
| POST | /api/discreet | Plan tranched transfer (`source, destination, amount, tranches, hops, mode`) |
| GET | /api/hop-library | Hop library |
| GET/POST | /api/route-templates | List / create templates |
| GET | /api/kpis | Volume + revenue KPIs |
| POST | /api/webhooks | Signed webhook receiver |
| POST | /api/simulate | RPC transaction simulation |

## Run locally
```bash
npm install
cp .env.example .env.local   # leave MULTIHOPPER_API_KEY empty for Sandbox Mode
npm run dev
npm run typecheck && npm test && npm run build
```

## Configuration
| Variable | Description |
|---|---|
| MULTIHOPPER_API_KEY | `mh_test_…` / `mh_live_…` key; empty = Sandbox Mode |
| MULTIHOPPER_ENV | `devnet` or `mainnet` |
| HOPSTREAM_WEBHOOK_SECRET | Shared secret for webhook signatures |
| SOLANA_RPC_URL | RPC used by /api/simulate |
| NEXT_PUBLIC_SOLANA_CLUSTER | Wallet adapter cluster |

All POST calls to MultiHopper send a fresh `Idempotency-Key`, as required by the API.

> Routing reduces simple on-chain linkage; it does not erase public-chain history or guarantee anonymity. HopStream holds no funds.

## License
MIT © 2026 IronCodeTrade
