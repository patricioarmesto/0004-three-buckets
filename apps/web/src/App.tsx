import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { AppShell, type SectionId } from "./components/AppShell";
import { SimulatePage } from "./features/simulate/SimulatePage";
import { ParametersPage } from "./features/params/ParametersPage";
import { useSimulate } from "./api/hooks";
import { buildSimulateRequest } from "./state/scenario-request";
import { PlanNextYearPage } from "./features/plan/PlanNextYearPage";
import { ConfigPage } from "./features/config/ConfigPage";
import { SavedRunsPage } from "./features/runs/SavedRunsPage";
import { ScenarioDraftProvider } from "./state/scenario-draft";

const queryClient = new QueryClient();

function Shell() {
  const [section, setSection] = useState<SectionId>("config");
  const sim = useSimulate();
  return (
    <AppShell activeSection={section} onSectionChange={setSection}>
      {section === "config" && <ConfigPage onGoToParams={() => setSection("params")} />}
      {section === "params" && <ParametersPage onRun={(req) => { sim.mutate(req); setSection("simulation"); }} />}
      {section === "simulation" && <SimulatePage externalSim={sim} />}
      {section === "plan" && <PlanNextYearPage />}
      {section === "runs" && <SavedRunsPage />}
    </AppShell>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ScenarioDraftProvider>
        <Shell />
      </ScenarioDraftProvider>
    </QueryClientProvider>
  );
}
