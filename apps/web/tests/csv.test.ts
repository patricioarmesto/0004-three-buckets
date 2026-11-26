import { describe, expect, it } from "vitest";
import { parseSeriesCsv, seriesToCsv } from "../src/lib/csv";

describe("csv", () => {
  it("parses year,value CSV", () => {
    expect(parseSeriesCsv("year,value\n2000,-0.091\n2001,-0.1189")).toEqual([
      { year: 2000, value: -0.091 },
      { year: 2001, value: -0.1189 }
    ]);
  });

  it("rejects duplicate years", () => {
    expect(() => parseSeriesCsv("year,value\n2000,0.1\n2000,0.2")).toThrow(/duplicate year/i);
  });
});
