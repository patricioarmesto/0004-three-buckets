import { describe, expect, it } from "vitest";
import { formatCentsUSD } from "../src/lib/format";

describe("format", () => {
  it("formats integer cents as USD", () => {
    expect(formatCentsUSD(100000000)).toBe("$1,000,000.00");
  });
});
