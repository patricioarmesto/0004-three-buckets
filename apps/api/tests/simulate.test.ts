import { describe, expect, it } from "vitest";
import { buildServer } from "../src/server";

describe("simulate endpoint", () => {
  it("simulates default scenario", async () => {
    const app = await buildServer({ databasePath: ":memory:" });
    const res = await app.inject({
      method: "POST",
      url: "/api/simulate",
      payload: { preset: "SPY", anioInicio: 2000, anioFin: 2024, config: {} }
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.rows).toHaveLength(25);
  });

  it("returns 400 for missing years", async () => {
    const app = await buildServer({ databasePath: ":memory:" });
    const res = await app.inject({
      method: "POST",
      url: "/api/simulate",
      payload: { preset: "QQQ", anioInicio: 1995, anioFin: 2005, config: {} }
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe("MISSING_DATA");
  });
});
