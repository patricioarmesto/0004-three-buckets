import { describe, expect, it } from "vitest";
import { readScenarioFromHash, writeScenarioHash } from "../src/lib/share-link";

describe("share-link", () => {
  it("restores scenario from URL fragment", () => {
    const hash = writeScenarioHash({ schemaVersion: 1, scenario: { preset: "SPY", anioInicio: 2000, anioFin: 2024, config: {} } });
    window.location.hash = hash;
    expect(readScenarioFromHash()).toMatchObject({ schemaVersion: 1 });
  });

  it("returns recoverable error for malformed hash", () => {
    window.location.hash = "#scenario=v1.bad";
    expect(readScenarioFromHash()).toEqual({ error: expect.stringMatching(/invalid share payload/i) });
  });
});
