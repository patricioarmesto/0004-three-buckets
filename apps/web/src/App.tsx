import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { AppShell, type SectionId } from "./components/AppShell";
import { Alert } from "./components/ui/alert";
import { ParametersPage } from "./features/params/ParametersPage";
import { SimulationPage } from "./features/simulation/SimulationPage";
import { useSimulate } from "./api/hooks";
import { PlanNextYearPage } from "./features/plan/PlanNextYearPage";
import { ConfigPage } from "./features/config/ConfigPage";
import { SavedRunsPage } from "./features/runs/SavedRunsPage";
import { readScenarioFromHash } from "./lib/share-link";
import { ScenarioDraftProvider, useScenarioDraft } from "./state/scenario-draft";
import { createInitialDraft } from "./state/scenario-request";

const queryClient = new QueryClient();

function Shell() {
  const [section, setSection] = useState<SectionId>("config");
  const [shareError, setShareError] = useState<string | null>(null);
  const sim = useSimulate();
  const { loadDraft } = useScenarioDraft();

  useEffect(() => {
    const shared = readScenarioFromHash();
    if (!shared) return;
    if ("error" in shared) {
      setShareError(shared.error);
      return;
    }
    const base = createInitialDraft();
    loadDraft({
      ...base,
      preset: shared.scenario.preset ?? base.preset,
      anioInicio: shared.scenario.anioInicio ?? base.anioInicio,
      anioFin: shared.scenario.anioFin ?? base.anioFin,
      configDefaults: { ...base.configDefaults, ...(shared.scenario.config ?? {}) },
      runOverrides: {},
      customEquity: shared.scenario.customEquity,
      customBonos: shared.scenario.customBonos,
      customInflacion: shared.scenario.customInflacion
    });
    setSection("params");
  }, [loadDraft]);

  return (
    <AppShell activeSection={section} onSectionChange={setSection}>
      {shareError ? <Alert variant="destructive" className="mb-4">{shareError}</Alert> : null}
      {section === "config" && <ConfigPage onGoToParams={() => setSection("params")} />}
      {section === "params" && <ParametersPage onRun={(req) => { sim.mutate(req); setSection("simulation"); }} />}
      {section === "simulation" && <SimulationPage externalSim={sim} />}
      {section === "plan" && <PlanNextYearPage />}
      {section === "runs" && <SavedRunsPage onLoadRun={(draft) => { loadDraft(draft); setSection("simulation"); }} />}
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
