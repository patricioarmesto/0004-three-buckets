import { describe, expect, it } from "vitest";
import { buildSimulateRequest, createInitialDraft } from "../src/state/scenario-request";

describe("scenario draft", () => {
  it("builds simulation requests from config defaults", () => {
    const draft = createInitialDraft();
    const req = buildSimulateRequest(draft);
    expect(req.config.retiroMensualObjetivo).toBe(400000);
    expect(req.preset).toBe("SPY");
  });
});
