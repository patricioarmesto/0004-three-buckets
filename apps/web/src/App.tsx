import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { ErrorBanner } from "./components/ErrorBanner";
import { useSimulate } from "./api/hooks";
import { formatCentsUSD } from "./lib/format";

const queryClient = new QueryClient();

function SimulatePage() {
  const sim = useSimulate();
  return (
    <section>
      <h2>Simulate</h2>
      <button
        onClick={() => sim.mutate({ preset: "SPY", anioInicio: 2000, anioFin: 2024, config: {} })}
      >
        Run default simulation
      </button>
      <ErrorBanner error={sim.error} />
      {sim.data ? <p>Rows: {sim.data.rows.length} | Final: {formatCentsUSD(sim.data.rows.at(-1)?.total ?? 0)}</p> : null}
    </section>
  );
}

function Placeholder({ name }: { name: string }) {
  return <section><h2>{name}</h2><p>Coming in next tasks.</p></section>;
}

function Shell() {
  const [tab, setTab] = useState<"simulate" | "plan" | "data" | "runs">("simulate");
  return (
    <main style={{ fontFamily: "sans-serif", padding: 24, maxWidth: 1100, margin: "0 auto" }}>
      <h1>0004 Tree Buckets</h1>
      <nav style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {(["simulate", "plan", "data", "runs"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t}>{t}</button>
        ))}
      </nav>
      {tab === "simulate" && <SimulatePage />}
      {tab === "plan" && <Placeholder name="Plan Next Year" />}
      {tab === "data" && <Placeholder name="Data" />}
      {tab === "runs" && <Placeholder name="Saved Runs" />}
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
