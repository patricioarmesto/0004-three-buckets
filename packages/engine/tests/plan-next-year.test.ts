import { describe, expect, it } from "vitest";
import { defaultConfig, planNextYear } from "../src/index";

describe("planNextYear", () => {
  it("uses paso semantics: no B1 accrual, no reindex, ultimoRetRv controls B2 refill", () => {
    const capital = 90_000_000;
    const { resultado, estado } = planNextYear({
      config: defaultConfig(),
      b1: 6_000_000,
      b2: 21_600_000,
      b3: 62_400_000,
      retiroMensual: 400_000,
      gastosEsenciales: 250_000,
      aniosRestantes: 30,
      prevRetRv: -0.15
    });

    expect(resultado.retiroBase).toBe(4_800_000);
    expect(estado.b1Min).toBe(6_000_000);
    expect(estado.b2Obj).toBe(21_600_000);
    expect(resultado.acciones).toContain("No vender B3 (mercado en baja)");
    expect(resultado.acciones[0]).toBe("Retirar B1: 4,800,000");
    expect(capital).toBe(90_000_000);
  });
});
