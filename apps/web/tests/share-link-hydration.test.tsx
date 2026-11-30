import { describe, expect, it } from "vitest";
import { readScenarioFromHash, writeScenarioHash } from "../src/lib/share-link";

describe("share link hydration", () => {
  it("returns error for invalid hash", () => {
    window.location.hash = "#scenario=not-valid";
    expect(readScenarioFromHash()).toEqual({ error: "Invalid share payload" });
  });

  it("reads valid hash", () => {
    window.location.hash = writeScenarioHash({ schemaVersion: 1, scenario: { preset: "SPY", anioInicio: 2000, anioFin: 2001, config: {} } as any });
    const res = readScenarioFromHash();
    expect(res && "error" in res ? null : res?.schemaVersion).toBe(1);
  });
});
