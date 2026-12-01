import { defaultConfig } from "@three-buckets/engine";
import { describe, expect, it } from "vitest";
import {
  createInitialDraft,
  draftFromScenario,
  getEffectiveConfig
} from "../src/state/scenario-request";

describe("scenario hydration", () => {
  it("keeps imported run config in overrides without mutating config defaults", () => {
    const base = createInitialDraft();
    base.configDefaults = { ...base.configDefaults, capitalInicial: 77_700_000 };
    const result = [{ anio: 2001 }];

    const draft = draftFromScenario(
      {
        preset: "QQQ",
        anioInicio: 2001,
        anioFin: 2002,
        config: { capitalInicial: 123_000_000 }
      },
      base,
      result
    );

    expect(draft.configDefaults.capitalInicial).toBe(77_700_000);
    expect(draft.runOverrides.capitalInicial).toBe(123_000_000);
    expect(getEffectiveConfig(draft).capitalInicial).toBe(123_000_000);
    expect(draft.preset).toBe("QQQ");
    expect(draft.anioInicio).toBe(2001);
    expect(draft.anioFin).toBe(2002);
    expect(draft.simulationResult).toBe(result);
    expect(defaultConfig().capitalInicial).not.toBe(123_000_000);
  });
});
