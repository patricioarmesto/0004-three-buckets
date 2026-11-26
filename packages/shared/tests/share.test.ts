import { describe, expect, it } from "vitest";
import { decodeSharePayload, encodeSharePayload } from "../src/share";

describe("share payload", () => {
  it("round trips scenario payload through compressed fragment", () => {
    const payload = {
      schemaVersion: 1 as const,
      scenario: {
        anioInicio: 2000,
        anioFin: 2024,
        preset: "SPY" as const,
        config: {}
      }
    };
    const encoded = encodeSharePayload(payload);
    expect(encoded.startsWith("v1.")).toBe(true);
    expect(decodeSharePayload(encoded)).toEqual(payload);
  });

  it("rejects malformed payload safely", () => {
    expect(() => decodeSharePayload("v1.not-base64")).toThrow(/Invalid share payload/);
  });
});
