import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { SimulatePage } from "./features/simulate/SimulatePage";
import { PlanNextYearPage } from "./features/plan/PlanNextYearPage";
import { DataPage } from "./features/data/DataPage";
import { SavedRunsPage } from "./features/runs/SavedRunsPage";

const queryClient = new QueryClient();

function Placeholder({ name }: { name: string }) {
  return <section><h2>{name}</h2><p>Coming in next tasks.</p></section>;
}

function Shell() {
  const [tab, setTab] = useState<"simulate" | "plan" | "data" | "runs">("simulate");
  return (
    <main data-testid="app-shell" style={{ fontFamily: "sans-serif", padding: 24, maxWidth: 1100, margin: "0 auto" }}>
      <h1>0004 Three Buckets</h1>
      <nav style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {(["simulate", "plan", "data", "runs"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t}>{t}</button>
        ))}
      </nav>
      {tab === "simulate" && <SimulatePage />}
      {tab === "plan" && <PlanNextYearPage />}
      {tab === "data" && <DataPage />}
      {tab === "runs" && <SavedRunsPage />}
    </main>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Shell />
    </QueryClientProvider>
  );
}
