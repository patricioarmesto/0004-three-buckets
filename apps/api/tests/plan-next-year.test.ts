import { describe, expect, it } from "vitest";
import { buildServer } from "../src/server";

describe("plan-next-year endpoint", () => {
  it("returns plan using ultimoRetRv semantics", async () => {
    const app = await buildServer({ databasePath: ":memory:" });
    const res = await app.inject({
      method: "POST",
      url: "/api/plan-next-year",
      payload: {
        b1: 6000000,
        b2: 21600000,
        b3: 62400000,
        retiroMensual: 400000,
        gastosEsenciales: 250000,
        aniosRestantes: 30,
        prevRetRv: -0.15,
        config: {}
      }
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.resultado.acciones).toContain("No vender B3 (mercado en baja)");
  });
});
