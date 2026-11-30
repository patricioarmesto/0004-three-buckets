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
  simulationResult?: unknown;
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

export function getEffectiveConfig(draft: ScenarioDraft): Config {
  return { ...draft.configDefaults, ...draft.runOverrides };
}

export function buildSimulateRequest(draft: ScenarioDraft): SimulateRequest {
  return {
    preset: draft.preset,
    anioInicio: draft.anioInicio,
    anioFin: draft.anioFin,
    config: getEffectiveConfig(draft),
    ...(draft.customEquity ? { customEquity: draft.customEquity } : {}),
    ...(draft.customBonos ? { customBonos: draft.customBonos } : {}),
    ...(draft.customInflacion ? { customInflacion: draft.customInflacion } : {})
  };
}
