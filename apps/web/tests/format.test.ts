import { describe, expect, it } from "vitest";
import { formatMoneyARS } from "../src/lib/format";

describe("format", () => {
  it("formats integer cents as ARS", () => {
    const formatted = formatMoneyARS(100000000).replace(/\u00a0/g, " ");
    expect(formatted).toContain("$");
    expect(formatted).toContain("1.000.000");
    expect(formatted).toMatch(/,00$/);
  });
});
