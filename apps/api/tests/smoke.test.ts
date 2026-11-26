import { describe, expect, it } from "vitest";
import { apiReady } from "../src/server";

describe("api scaffold", () => {
  it("loads", () => {
    expect(apiReady).toBe(true);
  });
});
