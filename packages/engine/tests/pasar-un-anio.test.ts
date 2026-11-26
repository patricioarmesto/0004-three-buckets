import { describe, expect, it } from "vitest";
import { BONOS, INFLACION, SPY, defaultConfig, pasarUnAnio } from "../src/index";

const cfg = defaultConfig();

describe("pasarUnAnio", () => {
  it("matches year-1 behavior with cent rounding", () => {
    const b1 = 6_000_000;
    const b2 = 24_000_000;
    const b3 = 70_000_000;
    const retiroAnual = 4_800_000;
    const { resultado, estado } = pasarUnAnio({
      config: cfg,
      anio: 2000,
      b1,
      b2,
      b3,
      retiroAnual,
      tasaInicial: retiroAnual / 100_000_000,
      prevRetRv: null,
      prevInfl: null,
      inflacionAcumulada: 1,
      aniosRestantes: 25,
      retRv: SPY[2000]!,
      retB: BONOS[2000]!,
      infl: INFLACION[2000]!
    });

    expect(resultado.anio).toBe(2000);
    expect(resultado.gkAccion).toBe("—");
    expect(resultado.retiroBase).toBe(4_800_000);
    expect(resultado.retiroFinal).toBe(4_800_000);
    expect(estado.retiroAnual).toBe(resultado.retiroFinal);
    expect(estado.prevRetRv).toBe(SPY[2000]);
    expect(estado.prevInfl).toBe(INFLACION[2000]);
    expect(resultado.total).toBe(resultado.b1 + resultado.b2 + resultado.b3);
  });

  it("uses override values for mins and objectives when provided", () => {
    const gastosActuales = 320_000;
    const retiroActual = 520_000;
    const { estado } = pasarUnAnio({
      config: cfg,
      anio: 2027,
      b1: 6_000_000,
      b2: 20_000_000,
      b3: 60_000_000,
      retiroAnual: retiroActual * 12,
      tasaInicial: 0.05,
      prevRetRv: -0.15,
      prevInfl: 0.03,
      inflacionAcumulada: 1,
      aniosRestantes: 30,
      retRv: 0,
      retB: 0,
      infl: 0,
      gastosEsenciales: gastosActuales,
      retiroMensual: retiroActual
    });

    expect(estado.b1Min).toBe(7_910_400); // 320000*24*1.03
    expect(estado.b2Min).toBe(19_281_600); // 520000*36*1.03
  });

  it("in paso mode does not reindex or accrue B1 when prevInfl 0 and retornoB1 0", () => {
    const capital = 90_000_000;
    const b1 = 6_000_000;
    const b2 = 21_600_000;
    const b3 = 62_400_000;
    const retiroAnual = 4_800_000;
    const { resultado, estado } = pasarUnAnio({
      config: cfg,
      anio: 2027,
      b1,
      b2,
      b3,
      retiroAnual,
      tasaInicial: retiroAnual / capital,
      prevRetRv: 0.1506,
      prevInfl: 0,
      inflacionAcumulada: 1,
      aniosRestantes: 30,
      retRv: 0,
      retB: 0,
      infl: 0,
      gastosEsenciales: 250_000,
      retiroMensual: 400_000,
      capitalInicial: capital,
      retornoB1: 0,
      ultimoRetRv: 0.1506
    });

    expect(resultado.retiroBase).toBe(retiroAnual);
    expect(estado.b1Min).toBe(6_000_000);
    expect(estado.b2Min).toBe(14_400_000);
    expect(estado.b2Obj).toBe(21_600_000);
    expect(resultado.acciones[0]).toBe("Retirar B1: 4,800,000");
  });

  it("preserves historical inflation adjustment rule", () => {
    const { resultado } = pasarUnAnio({
      config: cfg,
      anio: 2001,
      b1: 6_000_000,
      b2: 24_000_000,
      b3: 70_000_000,
      retiroAnual: 4_800_000,
      tasaInicial: 0.05,
      prevRetRv: 0.1,
      prevInfl: 0.03,
      inflacionAcumulada: 1,
      aniosRestantes: 24,
      retRv: 0.1,
      retB: 0.05,
      infl: 0.02
    });

    expect(resultado.retiroBase).toBe(4_944_000); // 4,800,000 * 1.03
  });

  it("blocks B2 refill when current year fell", () => {
    const { resultado } = pasarUnAnio({
      config: cfg,
      anio: 2008,
      b1: 6_000_000,
      b2: 24_000_000,
      b3: 60_000_000,
      retiroAnual: 4_800_000,
      tasaInicial: 0.05,
      prevRetRv: 0.0549,
      prevInfl: 0.0385,
      inflacionAcumulada: 1,
      aniosRestantes: 25,
      retRv: -0.37,
      retB: 0.05,
      infl: 0.001
    });

    expect(resultado.acciones.some((a) => a.startsWith("Recargar B2"))).toBe(false);
    expect(resultado.acciones).toContain("No vender B3 (mercado en baja)");
  });

  it("enables B2 refill when current year rose despite previous year fall", () => {
    const { resultado } = pasarUnAnio({
      config: cfg,
      anio: 2009,
      b1: 6_000_000,
      b2: 24_000_000,
      b3: 60_000_000,
      retiroAnual: 4_800_000,
      tasaInicial: 0.05,
      prevRetRv: -0.37,
      prevInfl: 0.001,
      inflacionAcumulada: 1,
      aniosRestantes: 24,
      retRv: 0.2646,
      retB: 0.059,
      infl: 0.0272
    });

    expect(resultado.acciones.some((a) => a.startsWith("Recargar B2"))).toBe(true);
    expect(resultado.acciones).not.toContain("No vender B3 (mercado en baja)");
  });

  it("uses ultimoRetRv in plan mode when future returns are assumed 0", () => {
    const capital = 90_000_000;
    const { resultado } = pasarUnAnio({
      config: cfg,
      anio: 2027,
      b1: 6_000_000,
      b2: 21_600_000,
      b3: 62_400_000,
      retiroAnual: 4_800_000,
      tasaInicial: 4_800_000 / capital,
      prevRetRv: -0.15,
      prevInfl: 0,
      inflacionAcumulada: 1,
      aniosRestantes: 30,
      retRv: 0,
      retB: 0,
      infl: 0,
      gastosEsenciales: 250_000,
      retiroMensual: 400_000,
      capitalInicial: capital,
      retornoB1: 0,
      ultimoRetRv: -0.15
    });

    expect(resultado.acciones.some((a) => a.startsWith("Recargar B2"))).toBe(false);
    expect(resultado.acciones).toContain("No vender B3 (mercado en baja)");
  });

  it("does not emit zero-amount payment actions when funds exhausted", () => {
    const { resultado } = pasarUnAnio({
      config: cfg,
      anio: 2030,
      b1: 0,
      b2: 0,
      b3: 0,
      retiroAnual: 4_800_000,
      tasaInicial: 0.05,
      prevRetRv: 0.1,
      prevInfl: 0.03,
      inflacionAcumulada: 1,
      aniosRestantes: 30,
      retRv: 0,
      retB: 0,
      infl: 0,
      retornoB1: 0
    });

    expect(resultado.acciones.some((a) => a.endsWith(": 0"))).toBe(false);
    expect(resultado.alertas).toContain("🚨 Sin fondos para cubrir el retiro");
  });

  it("keeps B2 objective at least at forced-sale floor", () => {
    const { resultado } = pasarUnAnio({
      config: cfg,
      anio: 2027,
      b1: 6_000_000,
      b2: 10_000_000,
      b3: 30_000_000,
      retiroAnual: 4_800_000,
      tasaInicial: 4_800_000 / 46_000_000,
      prevRetRv: 0.1,
      prevInfl: 0,
      inflacionAcumulada: 1,
      aniosRestantes: 30,
      retRv: 0.1,
      retB: 0,
      infl: 0,
      gastosEsenciales: 250_000,
      retiroMensual: 400_000,
      capitalInicial: 46_000_000,
      retornoB1: 0
    });

    expect(resultado.acciones.some((a) => a.includes("Venta forzada"))).toBe(false);
    expect(resultado.b2).toBe(14_400_000);
  });
});
