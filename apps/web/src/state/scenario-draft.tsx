import { createContext, useContext, useState, type ReactNode } from "react";
import type { Config } from "@three-buckets/engine";
import { createInitialDraft, type ScenarioDraft } from "./scenario-request";

interface ScenarioDraftContextValue {
  draft: ScenarioDraft;
  setDraft: React.Dispatch<React.SetStateAction<ScenarioDraft>>;
  updateDefaults: (patch: Partial<Config>) => void;
  updateRunOverrides: (patch: Partial<Config>) => void;
  resetRunOverrides: () => void;
  loadDraft: (next: ScenarioDraft) => void;
}

const ScenarioDraftContext = createContext<ScenarioDraftContextValue | null>(null);

export function ScenarioDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<ScenarioDraft>(createInitialDraft);

  const updateDefaults = (patch: Partial<Config>) =>
    setDraft((d) => ({ ...d, configDefaults: { ...d.configDefaults, ...patch } }));
  const updateRunOverrides = (patch: Partial<Config>) =>
    setDraft((d) => ({ ...d, runOverrides: { ...d.runOverrides, ...patch } }));
  const resetRunOverrides = () => setDraft((d) => ({ ...d, runOverrides: {} }));
  const loadDraft = (next: ScenarioDraft) => setDraft(next);

  return (
    <ScenarioDraftContext.Provider
      value={{ draft, setDraft, updateDefaults, updateRunOverrides, resetRunOverrides, loadDraft }}
    >
      {children}
    </ScenarioDraftContext.Provider>
  );
}

export function useScenarioDraft() {
  const ctx = useContext(ScenarioDraftContext);
  if (!ctx) throw new Error("useScenarioDraft must be used within ScenarioDraftProvider");
  return ctx;
}
