import { pasarUnAnio } from "./pasar-un-anio";
import { defaultConfig, type Config, type ResultadoAnio, type SimulationState } from "./types";
import type { Cents } from "./money";

export interface PlanNextYearInput {
  config?: Config;
  b1: Cents;
  b2: Cents;
  b3: Cents;
  retiroMensual: Cents;
  gastosEsenciales: Cents;
  aniosRestantes: number;
  prevRetRv: number;
  anio?: number;
}

export function planNextYear(input: PlanNextYearInput): { resultado: ResultadoAnio; estado: SimulationState } {
  const config = { ...defaultConfig(), ...(input.config ?? {}) };
  const capital = input.b1 + input.b2 + input.b3;
  const retiroAnual = input.retiroMensual * 12;
  return pasarUnAnio({
    config,
    anio: input.anio ?? new Date().getUTCFullYear() + 1,
    b1: input.b1,
    b2: input.b2,
    b3: input.b3,
    retiroAnual,
    tasaInicial: retiroAnual / capital,
    prevRetRv: input.prevRetRv,
    prevInfl: 0,
    inflacionAcumulada: 1,
    aniosRestantes: input.aniosRestantes,
    retRv: 0,
    retB: 0,
    infl: 0,
    gastosEsenciales: input.gastosEsenciales,
    retiroMensual: input.retiroMensual,
    capitalInicial: capital,
    retornoB1: 0,
    ultimoRetRv: input.prevRetRv
  });
}
