import { describe, expect, it } from "vitest";
import { createInitialDraft, draftFromScenario } from "../src/state/scenario-request";

describe("scenario hydration", () => {
  it("hydrates imported scenario config into draft defaults and preserves result", () => {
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

    expect(draft.configDefaults.capitalInicial).toBe(123_000_000);
    expect(draft.preset).toBe("QQQ");
    expect(draft.anioInicio).toBe(2001);
    expect(draft.anioFin).toBe(2002);
    expect(draft.simulationResult).toBe(result);
  });
});
