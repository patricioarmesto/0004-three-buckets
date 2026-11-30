# Three Buckets UI Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign `apps/web` into a sober, UX-first shadcn/Tailwind interface with explicit hierarchy: Configuración → Parámetros → Simulación, while preserving existing simulation, planning, data, share, and saved-run capabilities.

**Architecture:** Keep the existing Vite+React+React Query app and API contracts. Add Tailwind/shadcn primitives, a typed `ScenarioDraft` context in the shell, and section components that compose existing hooks/helpers. Preserve domain logic in `packages/engine` and `packages/shared`; changes are primarily in `apps/web` plus docs/tests.

**Tech Stack:** React 18, Vite 6, TypeScript, Tailwind CSS, shadcn/ui (Radix primitives), React Query, React Hook Form/Zod where useful, Recharts, Vitest, Testing Library, pnpm workspaces, Docker Compose.

**Spec:** `docs/superpowers/specs/2026-11-30-three-buckets-ui-redesign-design.md`

## Global Constraints

- **Preserve business behavior:** Do not change engine/API simulation semantics, money-cent contract, or Guyton-Klinger rules.
- **Primary hierarchy:** Navigation must present `Configuración`, `Parámetros`, `Simulación` as primary ordered sections; `Plan próximo año` and `Corridas guardadas` are secondary.
- **Configurable defaults:** Configuración includes editable simulation defaults and market data management; Parámetros prefill from config and support per-run overrides without implicitly mutating global defaults.
- **Existing capabilities:** Simulate, plan-next-year, CSV data edit/import/validate/normalize/export helpers, share links, and saved runs must still work.
- **Visual tone:** Sober, analytical, data-first; no generic SaaS template tells (gradient hero, identical decorative cards, ALL-CAPS-everywhere labels, decorative icons without meaning).
- **Accessibility:** Visible focus, labels for inputs, alert/inline errors, keyboard-accessible controls, color not sole status signal, respect `prefers-reduced-motion`.
- **Testing:** TDD for new behavior; keep/update existing tests in same task as behavior changes; verify `pnpm -r typecheck`, `pnpm -r test`, `pnpm -r build`, Docker smoke.

## Review Focus

- **Invalid draft overrides / missing years / insufficient capital:** API/domain errors render as clear alert with code/message/details and leave user input intact; simulation domain codes are not swallowed as generic “Unknown error”.
- **Share link hydration with stale/invalid payloads:** valid `#scenario=...` hydrates draft and routes to relevant section; invalid payload shows a non-destructive error and app remains usable.
- **Saved run load/delete lifecycle:** loading a run hydrates draft/result; deleting asks for confirmation, only deletes on confirm, refreshes list, and handles API errors visibly.
- **Config defaults vs per-run overrides:** editing Parámetros for one run does not silently overwrite Configuración defaults; “Guardar como defaults” (if implemented) is explicit and tested.
- **Responsive/narrow layout with dense data:** tables/charts/KPI rows remain readable on mobile width without horizontal overflow breaking page layout; keyboard focus remains visible after restyle.

---

## File Structure

### New files

- `apps/web/postcss.config.js` - PostCSS config for Tailwind.
- `apps/web/tailwind.config.ts` - Tailwind theme/content config, CSS variable colors, fonts.
- `apps/web/components.json` - shadcn/ui configuration.
- `apps/web/src/index.css` - Tailwind directives + CSS token variables + base styles.
- `apps/web/src/lib/utils.ts` - `cn()` helper (`clsx` + `tailwind-merge`).
- `apps/web/src/components/ui/*.tsx` - shadcn primitives used by app (button, input, label, textarea, select/native-select wrapper, card, table, badge, alert, dialog, skeleton, separator, tabs/navigation primitives as needed).
- `apps/web/src/state/scenario-draft.tsx` - typed `ScenarioDraft` context/provider, default draft, reset/load helpers.
- `apps/web/src/state/scenario-request.ts` - pure helpers: draft -> simulate request, draft -> share payload, saved run -> draft patch.
- `apps/web/src/components/AppShell.tsx` - primary/secondary navigation, header, section layout.
- `apps/web/src/features/config/ConfigPage.tsx` - configuration section (defaults + market data).
- `apps/web/tests/scenario-draft.test.tsx` - draft/override/hydration behavior.
- `apps/web/tests/app-shell.test.tsx` - navigation hierarchy and section rendering.

### Modified files

- `apps/web/package.json` - Tailwind/shadcn/util deps and any test/setup deps needed.
- `apps/web/vite.config.ts` - alias `@` if used by shadcn config (or keep relative imports; be consistent).
- `apps/web/tsconfig.json` - path alias if adopted.
- `apps/web/index.html` - font preload/links if needed; keep title.
- `apps/web/src/main.tsx` - import `index.css`.
- `apps/web/src/App.tsx` - shell provider, section routing by state, share-link hydration.
- `apps/web/src/components/ErrorBanner.tsx` - alert-styled, preserve `error` prop.
- `apps/web/src/components/MoneyInput.tsx` - shadcn-styled input preserving contract.
- `apps/web/src/features/simulate/SimulatePage.tsx` - becomes Parámetros/Simulación-composed UI or is split into `ParametersPage.tsx` and `SimulationPage.tsx`.
- `apps/web/src/features/simulate/SimulationCharts.tsx` - sober chart styling.
- `apps/web/src/features/simulate/SimulationTable.tsx` - shadcn table styling.
- `apps/web/src/features/plan/PlanNextYearPage.tsx` - secondary section styling.
- `apps/web/src/features/data/DataPage.tsx` - moved/integrated into Configuración; may become data panel component.
- `apps/web/src/features/runs/SavedRunsPage.tsx` - load/delete confirm, better list UI.
- `apps/web/src/lib/share-link.ts` - keep API; optionally add helpers for section routing metadata.
- `apps/web/tests/smoke.test.tsx` - updated shell expectations.
- `apps/web/tests/simulate-page.test.tsx`, `plan-page.test.tsx`, `saved-runs-page.test.tsx` - update for new UI contracts.
- `README.md` - update UI description/screenshots notes only if needed; keep run instructions accurate.

### Existing files to read/reuse

- `packages/shared/src/scenario.ts` - config/scenario schema fields.
- `packages/shared/src/runs.ts` - saved run schemas.
- `packages/shared/src/share.ts` - share payload schema/encoding.
- `packages/engine/src/types.ts` - `defaultConfig`/result shapes.
- `apps/web/src/api/client.ts`, `apps/web/src/api/hooks.ts`.

## Task 1: Tailwind + shadcn Foundation

**Files:**
- Create: `apps/web/postcss.config.js`
- Create: `apps/web/tailwind.config.ts`
- Create: `apps/web/components.json`
- Create: `apps/web/src/index.css`
- Create: `apps/web/src/lib/utils.ts`
- Create: `apps/web/src/components/ui/button.tsx`
- Create: `apps/web/src/components/ui/card.tsx`
- Create: `apps/web/src/components/ui/input.tsx`
- Create: `apps/web/src/components/ui/label.tsx`
- Create: `apps/web/src/components/ui/alert.tsx`
- Modify: `apps/web/package.json`
- Modify: `apps/web/vite.config.ts`
- Modify: `apps/web/tsconfig.json`
- Modify: `apps/web/src/main.tsx`
- Test: `apps/web/tests/smoke.test.tsx`

**Interfaces:**
- Consumes: existing Vite React app entrypoint.
- Produces: Tailwind/shadcn build pipeline; `cn(...classes)` utility; base UI primitives; app renders with imported global CSS.

- [ ] **Step 1: Write failing smoke expectation for new shell hook class/structure**

Update `apps/web/tests/smoke.test.tsx` to assert the app still renders heading and has primary nav labels that will exist after shell work, while keeping it passing after Task 1 by only adding minimal structural class/data hook once implemented. Start with a failing assertion for a new `data-testid="app-shell"` on `<main>`/root wrapper:

```tsx
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { App } from "../src/App";

describe("web scaffold", () => {
  it("renders heading", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /0004 three buckets/i })).toBeInTheDocument();
    expect(screen.getByTestId("app-shell")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/smoke.test.tsx`
Expected: FAIL because `app-shell` test id is missing.

- [ ] **Step 3: Add Tailwind/shadcn dependencies and config**

Modify `apps/web/package.json` dependencies/devDependencies:

```json
{
  "dependencies": {
    "@radix-ui/react-dialog": "^1.1.6",
    "@radix-ui/react-label": "^2.1.2",
    "@radix-ui/react-select": "^2.1.6",
    "@radix-ui/react-separator": "^1.1.2",
    "@radix-ui/react-slot": "^1.1.2",
    "@radix-ui/react-tabs": "^1.1.3",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "lucide-react": "^0.511.0",
    "tailwind-merge": "^3.3.0"
  },
  "devDependencies": {
    "autoprefixer": "^10.4.21",
    "postcss": "^8.5.3",
    "tailwindcss": "^3.4.17"
  }
}
```

Create `apps/web/postcss.config.js`:

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
};
```

Create `apps/web/tailwind.config.ts`:

```ts
import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        muted: "hsl(var(--muted))",
        border: "hsl(var(--border))",
        accent: "hsl(var(--accent))",
        danger: "hsl(var(--danger))"
      },
      fontFamily: {
        sans: ["IBM Plex Sans", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"]
      }
    }
  },
  plugins: []
} satisfies Config;
```

Create `apps/web/src/index.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: 210 20% 98%;
  --foreground: 210 29% 13%;
  --card: 0 0% 100%;
  --muted: 210 18% 95%;
  --border: 214 20% 87%;
  --accent: 208 52% 35%;
  --danger: 7 56% 45%;
}

body {
  margin: 0;
  background: hsl(var(--background));
  color: hsl(var(--foreground));
  font-family: "IBM Plex Sans", sans-serif;
}
```

Create `apps/web/src/lib/utils.ts`:

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

Add `apps/web/components.json`:

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "src/index.css",
    "baseColor": "slate",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils"
  }
}
```

Update `apps/web/vite.config.ts` and `apps/web/tsconfig.json` with `@` alias:

```ts
// vite.config.ts
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  server: { proxy: { "/api": "http://localhost:3001" } }
});
```

```json
// tsconfig.json compilerOptions addition
"baseUrl": ".",
"paths": { "@/*": ["src/*"] }
```

Add minimal primitives (`button`, `card`, `input`, `label`, `alert`) using standard shadcn patterns adapted to tokens. Keep them small and typed.

Modify `apps/web/src/main.tsx`:

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

Modify `apps/web/src/App.tsx` to include `data-testid="app-shell"` on the root main element (preserving current behavior).

- [ ] **Step 4: Install and run tests**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm install`
Expected: lockfile updated, install succeeds.

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/smoke.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets
git add apps/web/package.json apps/web/postcss.config.js apps/web/tailwind.config.ts apps/web/components.json apps/web/src/index.css apps/web/src/lib/utils.ts apps/web/src/components/ui apps/web/src/main.tsx apps/web/src/App.tsx apps/web/vite.config.ts apps/web/tsconfig.json apps/web/tests/smoke.test.tsx pnpm-lock.yaml
git commit -m "feat(web): add tailwind and shadcn foundation"
```

## Task 2: App Shell and Primary Hierarchy Navigation

**Files:**
- Create: `apps/web/src/components/AppShell.tsx`
- Create: `apps/web/tests/app-shell.test.tsx`
- Modify: `apps/web/src/App.tsx`
- Modify: `apps/web/tests/smoke.test.tsx`

**Interfaces:**
- Consumes: section ids and labels.
- Produces: `<AppShell activeSection onSectionChange>{...}</AppShell>`; primary nav renders `1 Configuración`, `2 Parámetros`, `3 Simulación`; secondary nav renders `Plan próximo año`, `Corridas guardadas`.

- [ ] **Step 1: Write failing app shell test**

Create `apps/web/tests/app-shell.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppShell } from "../src/components/AppShell";

describe("AppShell", () => {
  it("renders primary hierarchy before secondary sections", () => {
    render(
      <AppShell activeSection="config" onSectionChange={vi.fn()}>
        <div>content</div>
      </AppShell>
    );
    const config = screen.getByRole("button", { name: /1 configuración/i });
    const params = screen.getByRole("button", { name: /2 parámetros/i });
    const sim = screen.getByRole("button", { name: /3 simulación/i });
    expect(config).toBeInTheDocument();
    expect(params).toBeInTheDocument();
    expect(sim).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /plan próximo año/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /corridas guardadas/i })).toBeInTheDocument();
    expect(config.compareDocumentPosition(params) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/app-shell.test.tsx`
Expected: FAIL with module not found / missing component.

- [ ] **Step 3: Implement AppShell**

Create `apps/web/src/components/AppShell.tsx`:

```tsx
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type SectionId = "config" | "params" | "simulation" | "plan" | "runs";

const PRIMARY: Array<{ id: SectionId; label: string }> = [
  { id: "config", label: "1 Configuración" },
  { id: "params", label: "2 Parámetros" },
  { id: "simulation", label: "3 Simulación" }
];

const SECONDARY: Array<{ id: SectionId; label: string }> = [
  { id: "plan", label: "Plan próximo año" },
  { id: "runs", label: "Corridas guardadas" }
];

export function AppShell({
  activeSection,
  onSectionChange,
  children
}: {
  activeSection: SectionId;
  onSectionChange: (id: SectionId) => void;
  children: ReactNode;
}) {
  const navButton = (item: { id: SectionId; label: string }, primary: boolean) => (
    <Button
      key={item.id}
      type="button"
      variant={activeSection === item.id ? "default" : "outline"}
      aria-pressed={activeSection === item.id}
      className={cn(!primary && "text-muted-foreground")}
      onClick={() => onSectionChange(item.id)}
    >
      {item.label}
    </Button>
  );
  return (
    <main data-testid="app-shell" className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <header className="mb-6 border-b border-border pb-4">
        <p className="font-mono text-xs text-muted-foreground">0004 / PLANIFICADOR</p>
        <h1 className="text-2xl font-semibold tracking-tight">0004 Three Buckets</h1>
        <p className="text-sm text-muted-foreground">Planificador de retiro · 3 buckets + Guyton-Klinger</p>
        <nav aria-label="Secciones" className="mt-4 flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-2">{PRIMARY.map((i) => navButton(i, true))}</div>
          <div className="ml-auto flex flex-wrap gap-2">{SECONDARY.map((i) => navButton(i, false))}</div>
        </nav>
      </header>
      {children}
    </main>
  );
}
```

Update `App.tsx` to use `AppShell` and section state; temporarily render existing pages in corresponding sections (`config` -> `DataPage`, `params` -> `SimulatePage` parameters, `simulation` -> `SimulatePage` result; simplest first pass is render existing components by section mapping while preserving behavior). Ensure smoke test expects heading still.

- [ ] **Step 4: Run tests**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/app-shell.test.tsx tests/smoke.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets
git add apps/web/src/components/AppShell.tsx apps/web/src/App.tsx apps/web/tests/app-shell.test.tsx apps/web/tests/smoke.test.tsx
git commit -m "feat(web): add app shell with primary hierarchy nav"
```

## Task 3: Scenario Draft State and Request Builders

**Files:**
- Create: `apps/web/src/state/scenario-draft.tsx`
- Create: `apps/web/src/state/scenario-request.ts`
- Create: `apps/web/tests/scenario-draft.test.tsx`
- Modify: `apps/web/src/App.tsx`

**Interfaces:**
- Consumes: `@three-buckets/shared` scenario/config schemas, `@three-buckets/engine` defaultConfig.
- Produces:
  - `ScenarioDraftProvider`, `useScenarioDraft()` hook.
  - `buildSimulateRequest(draft)` pure function.
  - Draft shape includes `configDefaults`, `runOverrides`, `preset`, `anioInicio`, `anioFin`, custom series, and `simulationResult`.

- [ ] **Step 1: Write failing draft tests**

Create `apps/web/tests/scenario-draft.test.tsx`:

```tsx
import { describe, expect, it } from "vitest";
import { buildSimulateRequest, createInitialDraft } from "../src/state/scenario-request";

describe("scenario draft", () => {
  it("prefills run from config defaults and applies overrides without mutating defaults", () => {
    const draft = createInitialDraft();
    const next = {
      ...draft,
      runOverrides: { ...draft.runOverrides, retiroMensualObjetivo: 500000 }
    };
    const req = buildSimulateRequest(next);
    expect(req.config.retiroMensualObjetivo).toBe(500000);
    expect(next.configDefaults.retiroMensualObjetivo).toBe(400000);
    expect(draft.configDefaults.retiroMensualObjetivo).toBe(400000);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/scenario-draft.test.tsx`
Expected: FAIL module not found.

- [ ] **Step 3: Implement draft model and pure builders**

Create `apps/web/src/state/scenario-request.ts`:

```ts
import { defaultConfig, type Config } from "@three-buckets/engine";
import type { SimulateRequest } from "@three-buckets/shared";

export interface ScenarioDraft {
  configDefaults: Config;
  runOverrides: Partial<Config>;
  preset: "SPY" | "QQQ";
  anioInicio: number;
  anioFin: number;
  customEquity?: Array<{ year: number; value: number }>;
  customBonos?: Array<{ year: number; value: number }>;
  customInflacion?: Array<{ year: number; value: number }>;
}

export function createInitialDraft(): ScenarioDraft {
  return {
    configDefaults: defaultConfig(),
    runOverrides: {},
    preset: "SPY",
    anioInicio: 2000,
    anioFin: 2024
  };
}

export function buildSimulateRequest(draft: ScenarioDraft): SimulateRequest {
  return {
    preset: draft.preset,
    anioInicio: draft.anioInicio,
    anioFin: draft.anioFin,
    config: { ...draft.configDefaults, ...draft.runOverrides },
    ...(draft.customEquity ? { customEquity: draft.customEquity } : {}),
    ...(draft.customBonos ? { customBonos: draft.customBonos } : {}),
    ...(draft.customInflacion ? { customInflacion: draft.customInflacion } : {})
  };
}
```

Create `apps/web/src/state/scenario-draft.tsx` with React context exposing `draft`, `setDraft`, `updateDefaults`, `updateRunOverrides`, `resetRunOverrides`, `loadDraft`.

Wrap `Shell` content in `ScenarioDraftProvider` in `App.tsx`.

- [ ] **Step 4: Run tests**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/scenario-draft.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets
git add apps/web/src/state/scenario-draft.tsx apps/web/src/state/scenario-request.ts apps/web/tests/scenario-draft.test.tsx apps/web/src/App.tsx
git commit -m "feat(web): add scenario draft state and request builders"
```

## Task 4: Configuración Section (Defaults + Market Data)

**Files:**
- Create: `apps/web/src/features/config/ConfigPage.tsx`
- Modify: `apps/web/src/features/data/DataPage.tsx` (reuse or fold into config panel)
- Modify: `apps/web/src/App.tsx`
- Test: `apps/web/tests/config-page.test.tsx`

**Interfaces:**
- Consumes: `useScenarioDraft`, `usePresets`, `parseSeriesCsv`, `seriesToCsv`.
- Produces: Configuración UI editing `configDefaults` and market CSV data; shows presets and readiness.

- [ ] **Step 1: Write failing config page test**

Create `apps/web/tests/config-page.test.tsx`:

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ScenarioDraftProvider, useScenarioDraft } from "../src/state/scenario-draft";
import { ConfigPage } from "../src/features/config/ConfigPage";

vi.mock("../src/api/hooks", () => ({ usePresets: () => ({ data: { presets: { SPY: { years: [2000, 2001] } } }, isLoading: false }) }));

function Probe() {
  const { draft } = useScenarioDraft();
  return <div data-testid="capital">{draft.configDefaults.capitalInicial}</div>;
}

describe("ConfigPage", () => {
  it("edits simulation defaults in draft", () => {
    render(<ScenarioDraftProvider><ConfigPage /><Probe /></ScenarioDraftProvider>);
    fireEvent.change(screen.getByLabelText(/capital inicial/i), { target: { value: "1200000" } });
    expect(screen.getByTestId("capital").textContent).not.toBe("100000000");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/config-page.test.tsx`
Expected: FAIL missing ConfigPage.

- [ ] **Step 3: Implement ConfigPage**

Create `ConfigPage.tsx` with two cards/panels:

```tsx
export function ConfigPage() {
  const { draft, updateDefaults, setDraft } = useScenarioDraft();
  const presets = usePresets();
  // render defaults form inputs bound to draft.configDefaults
  // render DataPage-style CSV editor for custom series; on valid parse store in draft
  // show readiness and button/link callback props for "Ir a Parámetros"
}
```

Use shadcn `Card`, `Input`, `Label`, `Button`, `Alert`. Money inputs should use `MoneyInput` (updated in Task 6) or cents-aware inputs; for defaults prefer dollars in UI but store cents.

Wire `App.tsx` to render `ConfigPage` for `config` section.

- [ ] **Step 4: Run tests**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/config-page.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets
git add apps/web/src/features/config/ConfigPage.tsx apps/web/src/features/data/DataPage.tsx apps/web/src/App.tsx apps/web/tests/config-page.test.tsx
git commit -m "feat(web): add configuration section for defaults and market data"
```

## Task 5: Parámetros Section with Prefill and Overrides

**Files:**
- Create: `apps/web/src/features/params/ParametersPage.tsx`
- Modify: `apps/web/src/state/scenario-request.ts`
- Modify: `apps/web/src/App.tsx`
- Test: `apps/web/tests/parameters-page.test.tsx`

**Interfaces:**
- Consumes: `useScenarioDraft`, `buildSimulateRequest`.
- Produces: parameters form prefilled from config defaults; per-run overrides; `onRun(request)` callback; override markers.

- [ ] **Step 1: Write failing parameters test**

Create `apps/web/tests/parameters-page.test.tsx`:

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ScenarioDraftProvider } from "../src/state/scenario-draft";
import { ParametersPage } from "../src/features/params/ParametersPage";

describe("ParametersPage", () => {
  it("prefills from defaults and emits run request", () => {
    const onRun = vi.fn();
    render(<ScenarioDraftProvider><ParametersPage onRun={onRun} /></ScenarioDraftProvider>);
    expect(screen.getByLabelText(/año inicio/i)).toHaveValue(2000);
    fireEvent.click(screen.getByRole("button", { name: /ejecutar simulación/i }));
    expect(onRun).toHaveBeenCalled();
    expect(onRun.mock.calls[0][0].config.capitalInicial).toBe(100000000);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/parameters-page.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement ParametersPage**

```tsx
export function ParametersPage({ onRun }: { onRun: (req: SimulateRequest) => void }) {
  const { draft, setDraft, updateRunOverrides } = useScenarioDraft();
  // inputs: preset, anioInicio, anioFin, key overrides
  // summary panel showing effective config
  // submit builds request via buildSimulateRequest and calls onRun
}
```

Add helper `getEffectiveConfig(draft)` in `scenario-request.ts` for summary rendering. Mark changed overrides with a small Badge/text “Modificado”.

- [ ] **Step 4: Run tests**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/parameters-page.test.tsx tests/scenario-draft.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets
git add apps/web/src/features/params/ParametersPage.tsx apps/web/src/state/scenario-request.ts apps/web/src/App.tsx apps/web/tests/parameters-page.test.tsx
git commit -m "feat(web): add parameters section with config prefill and overrides"
```

## Task 6: Simulación Section, Shared UI Wrappers, and Charts/Table Restyle

**Files:**
- Create: `apps/web/src/features/simulation/SimulationPage.tsx`
- Modify: `apps/web/src/features/simulate/SimulationCharts.tsx`
- Modify: `apps/web/src/features/simulate/SimulationTable.tsx`
- Modify: `apps/web/src/components/ErrorBanner.tsx`
- Modify: `apps/web/src/components/MoneyInput.tsx`
- Modify: `apps/web/src/App.tsx`
- Test: `apps/web/tests/simulation-page.test.tsx`
- Modify: `apps/web/tests/simulate-page.test.tsx` (keep compatibility or replace with new contract)

**Interfaces:**
- Consumes: `useSimulate`, `buildSimulateRequest`, draft state, result rows.
- Produces: Simulation page with context bar, KPIs, charts, table, error/empty/loading states; `ErrorBanner` and `MoneyInput` styled but API-compatible.

- [ ] **Step 1: Write failing simulation page test**

Create `apps/web/tests/simulation-page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ScenarioDraftProvider } from "../src/state/scenario-draft";
import { SimulationPage } from "../src/features/simulation/SimulationPage";

vi.mock("../src/api/hooks", async () => {
  const actual = await vi.importActual<any>("../src/api/hooks");
  return { ...actual, useSimulate: () => ({ mutate: vi.fn(), data: null, error: null, isPending: false }) };
});

describe("SimulationPage", () => {
  it("shows empty state before first run", () => {
    const qc = new QueryClient();
    render(<QueryClientProvider client={qc}><ScenarioDraftProvider><SimulationPage /></ScenarioDraftProvider></QueryClientProvider>);
    expect(screen.getByText(/configurá.*ejecutá|ejecutar simulación/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/simulation-page.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement SimulationPage and restyle components**

`SimulationPage.tsx` should render:
- empty state when no result;
- context/KPI summary from draft/result;
- `ErrorBanner` on mutation error;
- `SimulationCharts` and `SimulationTable` when result exists.

`ErrorBanner.tsx`:

```tsx
import { Alert } from "@/components/ui/alert";
import { ApiError } from "../api/client";

export function ErrorBanner({ error }: { error: unknown }) {
  if (!error) return null;
  const e = error as Partial<ApiError> & { message?: string };
  return (
    <Alert variant="destructive" role="alert" className="my-3">
      <div className="font-medium">{e.code ?? "Error"}: {e.message ?? "Unknown error"}</div>
      {e.details ? <pre className="mt-2 overflow-auto text-xs">{JSON.stringify(e.details, null, 2)}</pre> : null}
    </Alert>
  );
}
```

`MoneyInput.tsx` keeps same props and blur-parse contract; uses shadcn `Label` + `Input`.

Charts/table get sober palette, grid/border styling, responsive container, sticky table header.

- [ ] **Step 4: Run tests**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/simulation-page.test.tsx tests/simulate-page.test.tsx`
Expected: PASS (update old simulate-page test only if its contract moved; prefer keeping an equivalent test).

- [ ] **Step 5: Commit**

```bash
cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets
git add apps/web/src/features/simulation/SimulationPage.tsx apps/web/src/features/simulate/SimulationCharts.tsx apps/web/src/features/simulate/SimulationTable.tsx apps/web/src/components/ErrorBanner.tsx apps/web/src/components/MoneyInput.tsx apps/web/src/App.tsx apps/web/tests/simulation-page.test.tsx apps/web/tests/simulate-page.test.tsx
git commit -m "feat(web): add simulation section and restyle results components"
```

## Task 7: Plan Próximo Año as Secondary Section

**Files:**
- Modify: `apps/web/src/features/plan/PlanNextYearPage.tsx`
- Modify: `apps/web/tests/plan-page.test.tsx`
- Modify: `apps/web/src/App.tsx` (if section wiring changed)

**Interfaces:**
- Consumes: `usePlanNextYear`, config defaults where useful.
- Produces: same plan-next-year capability, visually aligned with new system.

- [ ] **Step 1: Update/extend failing test for new UI contract**

Add assertion for section heading and accessible form structure while preserving behavior:

```tsx
expect(screen.getByRole("heading", { name: /plan próximo año/i })).toBeInTheDocument();
expect(screen.getByRole("button", { name: /calcular plan|plan next year/i })).toBeInTheDocument();
```

Keep existing mutation/result assertion.

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/plan-page.test.tsx`
Expected: FAIL on updated label/structure.

- [ ] **Step 3: Implement restyle**

Refactor layout to shadcn Cards/Inputs/Labels/Alert; keep payload semantics (`prevRetRv` percent-to-decimal conversion, cents fields). Optionally prefill from `draft.configDefaults` but do not couple to main flow.

- [ ] **Step 4: Run tests**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/plan-page.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets
git add apps/web/src/features/plan/PlanNextYearPage.tsx apps/web/tests/plan-page.test.tsx apps/web/src/App.tsx
git commit -m "feat(web): restyle plan-next-year as secondary section"
```

## Task 8: Corridas Guardadas Load/Delete Confirm and Share Hydration

**Files:**
- Modify: `apps/web/src/features/runs/SavedRunsPage.tsx`
- Modify: `apps/web/src/lib/share-link.ts`
- Modify: `apps/web/src/state/scenario-request.ts`
- Modify: `apps/web/src/App.tsx`
- Test: `apps/web/tests/saved-runs-page.test.tsx`
- Create: `apps/web/tests/share-link-hydration.test.tsx`

**Interfaces:**
- Consumes: runs hooks, share-link helpers, draft setter.
- Produces: load run -> draft/result + navigate to Simulación/Parámetros; delete confirmation dialog; invalid share hash shows non-destructive error.

- [ ] **Step 1: Write failing tests**

Extend `saved-runs-page.test.tsx`:

```tsx
it("asks for confirmation before deleting", async () => {
  const mutate = vi.fn();
  // mock useDeleteRun to return mutate
  render(<SavedRunsPage />);
  await user.click(screen.getByRole("button", { name: /eliminar/i }));
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: /confirmar/i }));
  expect(mutate).toHaveBeenCalledWith("1");
});
```

Create `share-link-hydration.test.tsx` to assert invalid hash returns error and valid hash hydrates draft:

```ts
expect(readScenarioFromHash()).toEqual({ error: "Invalid share payload" });
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/saved-runs-page.test.tsx tests/share-link-hydration.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement load/delete/hydration**

Add Dialog-based confirm in `SavedRunsPage`. Add `onLoadRun` prop or use context to hydrate draft. In `App.tsx`, on mount read hash; if valid, set draft and active section; if invalid, set non-blocking error banner/state.

- [ ] **Step 4: Run tests**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/saved-runs-page.test.tsx tests/share-link-hydration.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets
git add apps/web/src/features/runs/SavedRunsPage.tsx apps/web/src/lib/share-link.ts apps/web/src/state/scenario-request.ts apps/web/src/App.tsx apps/web/tests/saved-runs-page.test.tsx apps/web/tests/share-link-hydration.test.tsx
git commit -m "feat(web): add share hydration and saved-run load/delete flows"
```

## Task 9: Polish, Accessibility, Responsive Behavior, Docs

**Files:**
- Modify: `apps/web/src/index.css`
- Modify: `apps/web/src/components/AppShell.tsx`
- Modify: `apps/web/src/features/simulation/SimulationPage.tsx`
- Modify: `apps/web/src/features/simulate/SimulationTable.tsx`
- Modify: `README.md`
- Test: `apps/web/tests/app-shell.test.tsx`

**Interfaces:**
- Consumes: existing implemented sections.
- Produces: responsive, keyboard/focus-visible, reduced-motion-aware UI; README reflects new UI.

- [ ] **Step 1: Write failing accessibility/responsive smoke assertions**

Add tests for focusable nav buttons and presence of main landmark/section headings. If adding reduced-motion CSS, assert class/token presence where practical, otherwise verify behavior by code review and manual check.

```tsx
expect(screen.getByRole("navigation", { name: /secciones/i })).toBeInTheDocument();
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/app-shell.test.tsx`
Expected: FAIL until nav landmark/labels added.

- [ ] **Step 3: Implement polish**

Add CSS:

```css
@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}
```

Ensure tables use `overflow-x-auto` wrappers; KPI/cards stack on mobile; nav wraps; focus rings visible.

Update `README.md` with short note about UI hierarchy and shadcn/Tailwind stack.

- [ ] **Step 4: Run tests**

Run: `cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets && pnpm --filter @three-buckets/web test -- tests/app-shell.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets
git add apps/web/src/index.css apps/web/src/components/AppShell.tsx apps/web/src/features/simulation/SimulationPage.tsx apps/web/src/features/simulate/SimulationTable.tsx README.md apps/web/tests/app-shell.test.tsx
git commit -m "chore(web): polish responsive accessible UI and docs"
```

## Task 10: Full Verification, Docker Smoke, and Final Audit

**Files:**
- Modify: `docs/parity-notes.md` only if UI work exposed parity note updates needed (unlikely; avoid).
- Modify: any files required by failing verification (must be paired with failing test first).

**Interfaces:**
- Consumes: complete workspace.
- Produces: verified green build/test/typecheck and Docker smoke evidence.

- [ ] **Step 1: Run full automated verification**

Run:
```bash
cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets
pnpm -r typecheck
pnpm -r test
pnpm -r build
```
Expected: all PASS.

- [ ] **Step 2: Run Docker smoke**

Run:
```bash
cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets
docker compose up --build -d
sleep 3
curl -s http://localhost:8080/api/health
curl -s http://localhost:8080/api/market-data/presets | head -c 120
docker compose down
```
Expected: health `{"ok":true}`, presets JSON returned, clean shutdown.

- [ ] **Step 3: Manual UI smoke checklist**

Run app locally (`pnpm dev`) and verify:
- Primary nav order is Configuración → Parámetros → Simulación; secondary sections visible.
- Config defaults edits prefill Parámetros; per-run override does not mutate defaults unless explicit.
- Simulación runs and displays KPIs/charts/table.
- Plan próximo año still works.
- Saved run load/delete confirm works; share link hydration works.

- [ ] **Step 4: Fix any defect with TDD**

If a verification step finds a bug, write failing test first, run it to fail, implement minimal fix, rerun targeted tests, then rerun affected verification.

- [ ] **Step 5: Commit verification/fixups**

```bash
cd /Users/patricioarmesto/repo/patricioarmesto/0004-three-buckets
git add -A
git commit -m "chore(web): verify ui redesign and fix regressions"
```

## Self-Review

- **Spec coverage:** Configuración/Parámetros/Simulación hierarchy (Tasks 2,4,5,6); config defaults+market data (Task 4); prefill+overrides (Tasks 3,5); simulation KPIs/charts/table (Task 6); plan secondary (Task 7); runs/share (Task 8); shadcn/Tailwind/a11y/responsive (Tasks 1,9); verification (Task 10).
- **Placeholder scan:** No TBD/TODO/“add validation later” in steps; commands and code blocks included.
- **Type consistency:** `ScenarioDraft`, `buildSimulateRequest`, `SectionId`, `AppShell`, `ConfigPage`, `ParametersPage`, `SimulationPage` names used consistently; adjust during implementation if a name changes, but keep interfaces coherent.
- **Review Focus:** Mapped to Tasks 6 (domain/API errors), 8 (share hydration/saved runs), 3/5 (defaults vs overrides), 9/10 (responsive/focus).

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-11-30-three-buckets-ui-redesign.md`. Please review the plan. Which execution approach would you prefer?

- **Subagent-driven** - A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** - I implement every task myself in this session, the way this harness runs work, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end. Runs well with a mid-tier session model, since the plan carries the design.

For this plan I recommend **Native**, because the tasks are tightly coupled around shared web shell/draft state and there are 10 UI-heavy tasks where fast local iteration matters; a shipped regression would be caught by the full test/build/docker verification and final whole-branch review. Does the plan capture what you want, and which approach should we use?