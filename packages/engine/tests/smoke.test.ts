import { describe, expect, it } from "vitest";
import { engineReady } from "../src/index";

describe("engine scaffold", () => {
  it("loads", () => {
    expect(engineReady).toBe(true);
  });
});
