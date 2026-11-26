import { describe, expect, it } from "vitest";
import { BONOS, INFLACION, QQQ, SPY, SimulationError, defaultConfig, simular } from "../src/index";

describe("simular", () => {
  it("rejects inverted range", () => {
    expect(() =>
      simular({
        config: defaultConfig(),
        retornosRv: SPY,
        retornosBonos: BONOS,
        inflacion: INFLACION,
        anioInicio: 2024,
        anioFin: 2000
      })
    ).toThrowError(SimulationError);
  });

  it("rejects missing years with detail", () => {
    try {
      simular({
        config: defaultConfig(),
        retornosRv: QQQ,
        retornosBonos: BONOS,
        inflacion: INFLACION,
        anioInicio: 1995,
        anioFin: 2005
      });
    } catch (e) {
      expect(e).toBeInstanceOf(SimulationError);
      expect((e as SimulationError).code).toBe("MISSING_DATA");
      expect((e as SimulationError).details?.missingYears).toContain(1995);
      return;
    }
    throw new Error("expected SimulationError");
  });

  it("simulates SPY 2000-2024 default scenario", async () => {
    const rows = simular({
      config: defaultConfig(),
      retornosRv: SPY,
      retornosBonos: BONOS,
      inflacion: INFLACION,
      anioInicio: 2000,
      anioFin: 2024
    });
    expect(rows).toHaveLength(25);
    expect(rows[0]?.anio).toBe(2000);
    expect(rows[24]?.anio).toBe(2024);

    const expected = (await import("./fixtures/spy-2000-2024.expected.json", { with: { type: "json" } })).default;
    const actual = rows.map((r) => ({
      anio: r.anio,
      retiroFinal: r.retiroFinal,
      tasaRetiro: r.tasaRetiro,
      gkAccion: r.gkAccion,
      b1: r.b1,
      b2: r.b2,
      b3: r.b3,
      total: r.total,
      acciones: r.acciones,
      alertas: r.alertas
    }));
    expect(actual).toEqual(expected);
  });
});
