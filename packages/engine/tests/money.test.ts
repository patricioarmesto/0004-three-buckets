import { describe, expect, it } from "vitest";
import { centsToDollars, dollarsToCents, mulCents, roundHalfUpCents } from "../src/money";

describe("money", () => {
  it("converts dollars to integer cents", () => {
    expect(dollarsToCents(2500)).toBe(250000);
    expect(dollarsToCents(0.1 + 0.2)).toBe(30);
  });

  it("rounds half up at cent boundary", () => {
    expect(roundHalfUpCents(100.5)).toBe(101);
    expect(roundHalfUpCents(100.4)).toBe(100);
    expect(roundHalfUpCents(-100.5)).toBe(-101);
  });

  it("multiplies money by factor and rounds at money-producing step", () => {
    expect(mulCents(6000000, 1.02)).toBe(6120000); // 60,000 * 1.02
    expect(mulCents(100, 0.105)).toBe(11);
  });

  it("formats cents as dollars for display boundaries only", () => {
    expect(centsToDollars(123456)).toBe(1234.56);
  });
});
