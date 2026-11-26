import { pasarUnAnio } from "./pasar-un-anio";
import { roundHalfUpCents } from "./money";
import { SimulationError, defaultConfig, type Config, type ResultadoAnio } from "./types";

export interface SimularInput {
  config?: Config;
  retornosRv: Record<number, number>;
  retornosBonos: Record<number, number>;
  inflacion: Record<number, number>;
  anioInicio: number;
  anioFin: number;
}

export function simular(input: SimularInput): ResultadoAnio[] {
  const config = { ...defaultConfig(), ...(input.config ?? {}) };
  const { retornosRv, retornosBonos, inflacion, anioInicio, anioFin } = input;

  if (anioInicio > anioFin) {
    throw new SimulationError(
      "INVALID_RANGE",
      `Rango inválido: anio_inicio (${anioInicio}) > anio_fin (${anioFin}).`,
      { anioInicio, anioFin }
    );
  }

  const missingYears = Array.from({ length: anioFin - anioInicio + 1 }, (_, i) => anioInicio + i).filter(
    (anio) => !(anio in retornosRv) || !(anio in retornosBonos) || !(anio in inflacion)
  );
  if (missingYears.length > 0) {
    const mostrar = missingYears.slice(0, 8).join(", ") + (missingYears.length > 8 ? "…" : "");
    throw new SimulationError(
      "MISSING_DATA",
      `Faltan datos de retorno/inflación para ${missingYears.length} año(s): ${mostrar}.`,
      { missingYears }
    );
  }

  const b1 = roundHalfUpCents(config.gastosEsencialesMensuales * config.pesoB1MesesEsenciales);
  const b2 = roundHalfUpCents(config.capitalInicial * config.pesoObjetivoB2Pct);
  const b3 = config.capitalInicial - b1 - b2;
  if (b3 < 0) {
    throw new SimulationError(
      "INSUFFICIENT_CAPITAL",
      `Capital inicial (${config.capitalInicial}) insuficiente: B1 (${b1}) + B2 (${b2}) lo exceden; B3 quedaría en ${b3}.`,
      { b1, b2, b3, capitalInicial: config.capitalInicial }
    );
  }

  let retiroAnual = config.retiroMensualObjetivo * 12;
  const tasaInicial = retiroAnual / config.capitalInicial;
  let prevRetRv: number | null = null;
  let prevInfl: number | null = null;
  let inflacionAcumulada = 1;
  let currentB1 = b1;
  let currentB2 = b2;
  let currentB3 = b3;
  const resultados: ResultadoAnio[] = [];

  for (let anio = anioInicio; anio <= anioFin; anio++) {
    const { resultado, estado } = pasarUnAnio({
      config,
      anio,
      b1: currentB1,
      b2: currentB2,
      b3: currentB3,
      retiroAnual,
      tasaInicial,
      prevRetRv,
      prevInfl,
      inflacionAcumulada,
      aniosRestantes: anioFin - anio + 1,
      retRv: retornosRv[anio]!,
      retB: retornosBonos[anio]!,
      infl: inflacion[anio]!
    });
    resultados.push(resultado);
    currentB1 = estado.b1;
    currentB2 = estado.b2;
    currentB3 = estado.b3;
    retiroAnual = estado.retiroAnual;
    prevRetRv = estado.prevRetRv;
    prevInfl = estado.prevInfl;
    inflacionAcumulada = estado.inflacionAcumulada;
  }

  return resultados;
}
