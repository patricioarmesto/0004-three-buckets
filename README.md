# 0004 Three Buckets

Shareable TypeScript/React webapp that ports the `patricioarmesto/tree-buckets` 3-bucket + Guyton-Klinger retirement simulator.

## Parity Baseline

- Source parity baseline: `patricioarmesto/tree-buckets@c4a05e0`
- Money model: integer cents, half-up rounding at each money-producing step. Rates remain decimal ratios.
- 2026 market data is YTD/partial where marked in source data; do not treat 2026 as a closed year.

## What It Does

- 3-bucket retirement simulation (B1 cash, B2 bonds, B3 equity)
- Guyton-Klinger withdrawal rules with preservation/prosperity guardrails
- Historical simulation over bundled SPY/QQQ + bonos + inflation series
- Plan-next-year mode (`--paso` semantics): no reindex, no B1 accrual, `ultimoRetRv` drives B2 refill rule
- Web UI (Tailwind + shadcn/ui): primary hierarchy **Configuración → Parámetros → Simulación**, plus secondary **Plan próximo año** and **Corridas guardadas**; charts, custom scenarios, data editing/import/export, share links, saved runs

## Local Development

```bash
pnpm install
pnpm -r test
pnpm -r typecheck
pnpm dev
```

- Web: Vite dev server
- API: Fastify on `:3001`
- Web dev proxies `/api/*` to `localhost:3001`

## Docker

```bash
docker compose up --build
```

- App: http://localhost:8080
- Health: http://localhost:8080/api/health
- SQLite volume: `threebuckets_data` mounted at `/data` in API container
- Reset saved runs: `docker compose down -v`

## API

- `GET /api/health`
- `GET /api/market-data/presets`
- `POST /api/simulate`
- `POST /api/plan-next-year`
- `GET/POST /api/runs`
- `GET/PUT/DELETE /api/runs/:id`

Errors return:

```json
{ "error": { "code": "MISSING_DATA", "message": "...", "details": { } } }
```

## Non-goals (v1)

- No user accounts/auth/multi-tenant isolation
- No Monte Carlo/forecasting
- No Python runtime dependency
- No background jobs/queues
