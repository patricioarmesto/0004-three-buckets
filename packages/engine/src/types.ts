import type { Cents } from "./money";

export interface Config {
  capitalInicial: Cents;
  pesoB1MesesEsenciales: number;
  pesoObjetivoB2Pct: number;
  umbralVentaForzadaB2Meses: number;
  bandaRebalanceoB3Pct: number;
  pesoObjetivoB3Pct: number;
  retiroMensualObjetivo: Cents;
  gastosEsencialesMensuales: Cents;
  gkUmbralPreservacion: number;
  gkUmbralProsperidad: number;
  gkRecortePct: number;
  gkAumentoPct: number;
  gkAniosMinimosPreservacion: number;
  retornoB1Pct: number;
}

export function defaultConfig(): Config {
  return {
    capitalInicial: 100_000_000,
    pesoB1MesesEsenciales: 24,
    pesoObjetivoB2Pct: 0.24,
    umbralVentaForzadaB2Meses: 36,
    bandaRebalanceoB3Pct: 0.05,
    pesoObjetivoB3Pct: 0.7,
    retiroMensualObjetivo: 400_000,
    gastosEsencialesMensuales: 250_000,
    gkUmbralPreservacion: 0.2,
    gkUmbralProsperidad: 0.2,
    gkRecortePct: 0.1,
    gkAumentoPct: 0.1,
    gkAniosMinimosPreservacion: 15,
    retornoB1Pct: 0.02
  };
}

export interface ResultadoAnio {
  anio: number;
  retornoRv: number;
  retornoBonos: number;
  inflacion: number;
  retiroBase: Cents;
  retiroFinal: Cents;
  tasaRetiro: number;
  gkAccion: "—" | "Recorte" | "Aumento";
  acciones: string[];
  b1: Cents;
  b2: Cents;
  b3: Cents;
  total: Cents;
  alertas: string[];
}

export interface SimulationState {
  b1: Cents;
  b2: Cents;
  b3: Cents;
  retiroAnual: Cents;
  prevRetRv: number | null;
  prevInfl: number | null;
  inflacionAcumulada: number;
  b1Min: Cents;
  b2Min: Cents;
  b2Obj: Cents;
  umbralRec: number;
  umbralAum: number;
}

export type SimulationErrorCode =
  | "INVALID_RANGE"
  | "MISSING_DATA"
  | "INSUFFICIENT_CAPITAL"
  | "INVALID_INPUT";

export class SimulationError extends Error {
  code: SimulationErrorCode;
  details: Record<string, unknown> | undefined;

  constructor(code: SimulationErrorCode, message: string, details?: Record<string, unknown>) {
    super(message);
    this.code = code;
    this.details = details;
    this.name = "SimulationError";
  }
}
