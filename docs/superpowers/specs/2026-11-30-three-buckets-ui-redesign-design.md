# 0004 Three Buckets – UI Redesign (shadcn/ui)

## Goal

Redesign `apps/web` into a polished, UX-first planning tool while preserving the existing three-buckets/Guyton-Klinger simulation capabilities. The UI hierarchy must be explicit: **Configuración first, Parámetros de corrida second, Simulación third**. The redesign adopts a sober, analytical visual system using Tailwind CSS + shadcn/ui.

## Scope

### In scope

- Visual and UX redesign of `apps/web`.
- Adopt Tailwind CSS and shadcn/ui primitives in `apps/web`.
- Reorganize navigation into separate sections with clear hierarchy.
- Configuration section includes market data and editable simulation defaults.
- Parameters section defines a run using configuration defaults with per-run overrides.
- Simulation section runs simulation and presents KPIs, charts, table, and actions.
- Keep `Plan próximo año` and `Corridas guardadas` as secondary sections with the same visual system.
- Preserve existing capabilities: historical simulation, plan-next-year, data edit/import/export helpers, share links, saved runs.
- Preserve/extend tests and verify with typecheck, tests, build, Docker smoke.

### Out of scope

- Engine/API business-rule changes.
- New backend features, auth, multi-user isolation.
- React Router/deep URL routing beyond existing hash share-link behavior.
- New financial features not already present in v1.

## Current Baseline

- Monorepo: `packages/engine`, `packages/shared`, `apps/api`, `apps/web`.
- Web stack: React 18 + Vite + React Query + React Hook Form + Zod + Recharts; inline styles; no Tailwind/shadcn.
- Current tabs: `simulate`, `plan`, `data`, `runs`.
- Existing contracts to preserve where practical: API client/hooks, share-link encoding, CSV helpers, saved-runs API, money formatting, simulation/plan behavior.

## Product/UX Design

### Primary hierarchy

The app is organized as separate sections, ordered by user intent:

1. **Configuración** - define model base before running.
2. **Parámetros** - define a specific run.
3. **Simulación** - execute and understand results.

Secondary sections: **Plan próximo año**, **Corridas guardadas**.

Navigation is not a blocking wizard. Users may move between sections, but visual weight, numbering, and default landing state make the intended flow obvious.

### Shell layout

```text
+----------------------------------------------------------------------------------+
| 0004 Three Buckets                                              [Compartir] [Guardar] |
| Planificador de retiro · 3 buckets + Guyton-Klinger                               |
|                                                                                   |
| [1 Configuración]  [2 Parámetros]  [3 Simulación]     Plan próximo año · Corridas  |
+----------------------------------------------------------------------------------+
| Section content                                                                    |
+----------------------------------------------------------------------------------+
```

- Primary nav items are numbered because they represent the intended sequence.
- Secondary items are visually quieter and unnumbered.
- Global actions are contextual: share/save appear when there is a meaningful draft/result.
- Landing section defaults to `Configuración` for first-time/empty state; loading a share link or saved run may route focus to `Parámetros` or `Simulación` as appropriate.

## Information Architecture

| Section | Purpose | Main contents |
|---|---|---|
| Configuración | Set base model | Editable simulation defaults, market presets, inflation/market CSV edit/import/validate/normalize/export, preset metadata |
| Parámetros | Define a run | Preset/dataset selection, year range, per-run overrides prefilled from config, run summary |
| Simulación | Execute/analyze | Run action, KPIs, Recharts charts, annual table, share/save/export actions, empty/loading/error states |
| Plan próximo año | Secondary planning tool | Existing plan-next-year form/result, styled consistently |
| Corridas guardadas | Secondary history | List/load/delete saved runs with confirmation |

## Screen Designs

### 1. Configuración

**Block A - Defaults de simulación (editable):**
- Capital inicial, gastos esenciales mensuales, retiro mensual/inicial as applicable, años restantes where relevant.
- GK/guardrails and bucket parameters: B1 months, B2 target %, forced-sale B2 months threshold, B1 return, other existing config fields exposed by schema/defaults.
- Inputs show units and short helper text. Validation is inline.

**Block B - Datos de mercado:**
- Preset summary (SPY/QQQ/bonos/inflación), years covered, 2026 YTD note where present.
- CSV textarea/editor with validate/normalize/export actions.
- Parsed custom series become part of draft when valid.

**Footer/status:** configuration readiness indicator; secondary CTA to go to Parámetros.

### 2. Parámetros

- Ordered form: dataset/preset, year range, overrides.
- Overrides are prefilled from Configuración. UI marks fields changed from defaults; optional action to “Guardar como defaults” updates Configuración explicitly (not implicit on every edit).
- Summary panel: “Esta corrida usará…” with key values.
- Primary CTA: `Ejecutar simulación`; on success moves/focuses Simulación.

### 3. Simulación

- Context bar: dataset, year range, key config, execution status.
- KPI row/cards: final total, final withdrawal, GK cuts/increases, years simulated, initial vs final delta.
- Charts (Recharts): B1/B2/B3/total evolution; withdrawal/rate/GK-related view as supported by current result shape; clear legends/tooltips.
- Annual table: sticky header, dense but readable, consistent money/percent formatting.
- Actions: share link, save run, export where supported.

### 4. Plan próximo año

- Secondary but first-class visual treatment.
- Preserve existing fields and semantics; improve grouping, labels, units, result card.
- Result shows GK action, withdrawal/rate, actions list, resulting totals.

### 5. Corridas guardadas

- List/table: name, created/updated date, key scenario metrics.
- Actions: load (hydrates draft/result), delete (confirmation dialog).
- Empty/loading/error states.

## Visual System

### Tone

Sober, analytical, trustworthy. Data-first, low ornamentation. Avoid generic SaaS/template aesthetics.

### Tokens

| Token | Value | Use |
|---|---:|---|
| `--bg` | `#F7F8FA` | App background |
| `--surface` | `#FFFFFF` | Cards/panels |
| `--surface-muted` | `#EEF2F6` | Subtle areas/table headers |
| `--text` | `#18212B` | Primary text |
| `--muted` | `#5B6775` | Secondary text |
| `--border` | `#D9DEE5` | Structure |
| `--accent` | `#2B5C8A` | Primary action/focus/active |
| `--accent-soft` | `#DCE8F3` | Selected/soft emphasis |
| `--success` | `#2F7A5B` | Positive semantic state |
| `--warning` | `#A56A1B` | Warning semantic state |
| `--danger` | `#B44332` | Error/destructive |

Typography:
- UI: IBM Plex Sans 400/500/600.
- Numeric/data emphasis: IBM Plex Mono 500, selective use (KPIs/table numeric columns).

Shape/elevation:
- Radius small/consistent (6-8px).
- Border-first hierarchy; minimal shadows.

### Component strategy

Use shadcn/ui primitives styled by tokens: Button, Input, Label, Select, Textarea, Card, Table, Tabs or nav buttons, Alert, Badge, Dialog, Skeleton, Separator, Tooltip only when necessary.

Keep domain wrappers where useful:
- `MoneyInput` - preserves cents/format behavior, renders through shadcn input primitives.
- `ErrorBanner` - renders API/domain errors through Alert pattern, keeps `error` prop contract.

## State and Data Flow

### Draft model

Introduce a typed `ScenarioDraft` in web app state (React context/provider near shell). It contains:
- simulation defaults/config editable in Configuración;
- run parameters (preset, year range, overrides);
- custom market/inflation series;
- source metadata (loaded share link/run id/name as applicable).

React Query remains source of truth for server state: presets, runs, mutations.

### Flow

1. **Configuración** edits defaults/data -> updates draft.
2. **Parámetros** reads draft defaults, applies per-run overrides -> builds simulate request.
3. **Simulación** executes request -> stores/displays result; enables share/save.
4. **Share link** serializes draft/scenario per existing schemaVersioned payload; loading hash hydrates draft and navigates to relevant section.
5. **Saved run load** hydrates draft and, if present, result; delete requires confirmation.

### Error handling

- API errors: Alert with code/message; collapsible details.
- Form validation: inline, field-specific; do not clear user input.
- Domain errors (SimulationError codes) surfaced in section context.
- Loading: skeletons for presets/runs/results.
- Empty simulation: clear CTA to configure/run.

## Accessibility and Responsiveness

- Keyboard-accessible navigation and controls; visible focus.
- Labels for every input; errors announced via alert/inline text.
- Color not sole indicator of GK/action status.
- `prefers-reduced-motion` respected.
- Responsive layouts: desktop summary panels side-by-side; mobile stacks with readable tables/charts.

## Testing Strategy

### Existing tests preserved/updated

- `apps/web/tests/smoke.test.tsx` - update to new shell hierarchy.
- `apps/web/tests/simulate-page.test.tsx`, `plan-page.test.tsx`, `saved-runs-page.test.tsx` - keep behavior contracts; update selectors/text where UI copy changes.
- `format.test.ts`, `csv.test.ts`, `share-link.test.ts` remain green.

### New tests (TDD for new behavior)

- Draft/config defaults flow: Configuración edits affect Parámetros defaults.
- Per-run overrides: do not mutate global defaults unless explicit save-defaults action used.
- Share-link hydration: loading hash populates draft and shows relevant section/result state.
- Saved run load/delete confirm: load hydrates; delete requires confirmation and refreshes list.
- Validation/UI states: required/invalid inputs show inline errors; API error alert renders details.

### Verification

- `pnpm -r typecheck`
- `pnpm -r test`
- `pnpm -r build`
- Docker smoke: `docker compose up --build -d`, `curl /api/health`, presets endpoint, `docker compose down`

## Risks and Mitigations

- **Risk:** shadcn/Tailwind setup disrupts Vite/test environment.  
  **Mitigation:** install/configure first, keep smoke test green before redesigning screens.
- **Risk:** UI refactor breaks tests tied to old copy/structure.  
  **Mitigation:** update tests in same task as behavior/copy change; preserve semantic roles/labels.
- **Risk:** Draft state introduces subtle override bugs.  
  **Mitigation:** explicit draft model, pure helper functions for request building, unit tests.
- **Risk:** Visual polish regresses accessibility.  
  **Mitigation:** use shadcn primitives, focus/error checks, contrast-conscious tokens.

## Acceptance Criteria

- Navigation clearly presents `Configuración`, `Parámetros`, `Simulación` as primary ordered sections; `Plan próximo año` and `Corridas guardadas` are secondary.
- Configuration includes editable simulation defaults and market data management.
- Parameters are prefilled from configuration and can override per run.
- Simulation shows clear KPIs, charts, and annual table with sober analytical styling.
- Existing simulate/plan/data/share/saved-runs capabilities work.
- All workspace tests/typecheck/build pass; Docker smoke passes.
