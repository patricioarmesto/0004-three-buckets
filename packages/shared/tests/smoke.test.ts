import { describe, expect, it } from "vitest";
import { sharedReady } from "../src/index";

describe("shared scaffold", () => {
  it("loads", () => {
    expect(sharedReady).toBe(true);
  });
});
