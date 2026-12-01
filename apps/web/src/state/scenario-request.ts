import { defaultConfig, type Config } from "@three-buckets/engine";
import type { MarketSeries, SimulateRequest } from "@three-buckets/shared";

export interface ScenarioDraft {
  configDefaults: Config;
  runOverrides: Partial<Config>;
  preset: "SPY" | "QQQ";
  anioInicio: number;
  anioFin: number;
  customEquity?: MarketSeries;
  customBonos?: MarketSeries;
  customInflacion?: MarketSeries;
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

type ConfigPatch = Partial<Record<keyof Config, Config[keyof Config] | undefined>>;

export function mergeConfig(base: Config, patch?: ConfigPatch): Config {
  if (!patch) return base;
  const out = { ...base };
  for (const [k, v] of Object.entries(patch) as Array<[keyof Config, Config[keyof Config] | undefined]>) {
    if (v !== undefined) (out as any)[k] = v;
  }
  return out;
}

export function getEffectiveConfig(draft: ScenarioDraft): Config {
  return mergeConfig(draft.configDefaults, draft.runOverrides);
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

export interface ImportedScenario {
  preset?: "SPY" | "QQQ" | undefined;
  anioInicio?: number | undefined;
  anioFin?: number | undefined;
  config?: ConfigPatch | undefined;
  customEquity?: MarketSeries | undefined;
  customBonos?: MarketSeries | undefined;
  customInflacion?: MarketSeries | undefined;
}

export function draftFromScenario(
  scenario: ImportedScenario,
  base: ScenarioDraft = createInitialDraft(),
  result?: unknown
): ScenarioDraft {
  const next: ScenarioDraft = {
    ...base,
    preset: scenario.preset ?? base.preset,
    anioInicio: scenario.anioInicio ?? base.anioInicio,
    anioFin: scenario.anioFin ?? base.anioFin,
    runOverrides: scenario.config ? { ...mergeConfig(defaultConfig(), scenario.config) } : {}
  };
  for (const key of ["customEquity", "customBonos", "customInflacion"] as const) {
    if (scenario[key] !== undefined) (next as any)[key] = scenario[key];
    else delete (next as any)[key];
  }
  if (result !== undefined) (next as any).simulationResult = result;
  else delete (next as any).simulationResult;
  return next;
}
