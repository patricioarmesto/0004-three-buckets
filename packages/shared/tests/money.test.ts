import { describe, expect, it } from "vitest";
import { dollarInputToCents, moneyCentsSchema } from "../src/money";

describe("shared money schema", () => {
  it("accepts safe integer cents", () => {
    expect(moneyCentsSchema.parse(12345)).toBe(12345);
  });

  it("rejects float cents", () => {
    expect(() => moneyCentsSchema.parse(12.34)).toThrow();
  });

  it("converts dollar input to cents half-up", () => {
    expect(dollarInputToCents("2500.005")).toBe(250001);
  });
});
