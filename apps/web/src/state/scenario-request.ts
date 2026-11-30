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
