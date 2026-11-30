import { describe, expect, it } from "vitest";
import { buildSimulateRequest, createInitialDraft } from "../src/state/scenario-request";

describe("scenario draft", () => {
  it("prefills run from config defaults and applies overrides without mutating defaults", () => {
    const draft = createInitialDraft();
    const next = {
      ...draft,
      runOverrides: { ...draft.runOverrides, retiroMensualObjetivo: 500000 }
    };
    const req = buildSimulateRequest(next);
    expect(req.config.retiroMensualObjetivo).toBe(500000);
    expect(next.configDefaults.retiroMensualObjetivo).toBe(400000);
    expect(draft.configDefaults.retiroMensualObjetivo).toBe(400000);
  });
});
