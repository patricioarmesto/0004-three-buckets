import { assertCents, mulCents, roundHalfUpCents, type Cents } from "./money";
import type { Config, ResultadoAnio, SimulationState } from "./types";

export interface PasarUnAnioInput {
  config: Config;
  anio: number;
  b1: Cents;
  b2: Cents;
  b3: Cents;
  retiroAnual: Cents;
  tasaInicial: number;
  prevRetRv: number | null;
  prevInfl: number | null;
  inflacionAcumulada: number;
  aniosRestantes: number;
  retRv: number;
  retB: number;
  infl: number;
  gastosEsenciales?: Cents;
  retiroMensual?: Cents;
  capitalInicial?: Cents;
  retornoB1?: number;
  ultimoRetRv?: number;
}

function fmtCents(cents: Cents): string {
  return Math.round(cents).toLocaleString("en-US");
}

export function pasarUnAnio(input: PasarUnAnioInput): { resultado: ResultadoAnio; estado: SimulationState } {
  const {
    config,
    anio,
    retiroAnual,
    tasaInicial,
    prevRetRv,
    prevInfl,
    aniosRestantes,
    retRv,
    retB,
    infl,
    gastosEsenciales,
    retiroMensual,
    capitalInicial,
    retornoB1,
    ultimoRetRv
  } = input;

  let b1 = assertCents(input.b1, "b1");
  let b2 = assertCents(input.b2, "b2");
  let b3 = assertCents(input.b3, "b3");
  let inflacionAcumulada = input.inflacionAcumulada;

  const gastosActuales = gastosEsenciales ?? config.gastosEsencialesMensuales;
  const retiroActual = retiroMensual ?? config.retiroMensualObjetivo;
  const capitalRef = capitalInicial ?? config.capitalInicial;

  if (prevInfl !== null) {
    inflacionAcumulada *= 1 + prevInfl;
  }

  const b1Min = mulCents(roundHalfUpCents(gastosActuales * config.pesoB1MesesEsenciales), inflacionAcumulada);
  const b2Min = mulCents(roundHalfUpCents(retiroActual * config.umbralVentaForzadaB2Meses), inflacionAcumulada);
  const b2Obj = mulCents(roundHalfUpCents(capitalRef * config.pesoObjetivoB2Pct), inflacionAcumulada);

  b1 = mulCents(b1, 1 + (retornoB1 ?? config.retornoB1Pct));
  b2 = mulCents(b2, 1 + retB);
  b3 = mulCents(b3, 1 + retRv);
  const totalPostRet = b1 + b2 + b3;

  let retiroBase: Cents;
  if (prevRetRv === null) {
    retiroBase = retiroAnual;
  } else if (prevRetRv > 0) {
    retiroBase = mulCents(retiroAnual, 1 + (prevInfl ?? 0));
  } else {
    retiroBase = retiroAnual;
  }

  const tasaActual = totalPostRet > 0 ? retiroBase / totalPostRet : Number.POSITIVE_INFINITY;
  const umbralRec = tasaInicial * (1 + config.gkUmbralPreservacion);
  const umbralAum = tasaInicial * (1 - config.gkUmbralProsperidad);

  let gkAccion: ResultadoAnio["gkAccion"];
  let retiroFinal: Cents;
  if (tasaActual > umbralRec && aniosRestantes > config.gkAniosMinimosPreservacion) {
    gkAccion = "Recorte";
    retiroFinal = mulCents(retiroBase, 1 - config.gkRecortePct);
  } else if (tasaActual < umbralAum) {
    gkAccion = "Aumento";
    retiroFinal = mulCents(retiroBase, 1 + config.gkAumentoPct);
  } else {
    gkAccion = "—";
    retiroFinal = retiroBase;
  }

  const acciones: string[] = [];
  let restante = retiroFinal;

  const pagoB1 = Math.min(b1, restante);
  b1 -= pagoB1;
  restante -= pagoB1;
  if (pagoB1 > 0) acciones.push(`Retirar B1: ${fmtCents(pagoB1)}`);

  if (restante > 0) {
    const pagoB2 = Math.min(b2, restante);
    b2 -= pagoB2;
    restante -= pagoB2;
    if (pagoB2 > 0) acciones.push(`⚠️ Retirar B2: ${fmtCents(pagoB2)}`);
  }

  if (restante > 0) {
    const pagoB3 = Math.min(b3, restante);
    b3 -= pagoB3;
    restante -= pagoB3;
    if (pagoB3 > 0) acciones.push(`🚨 Retirar B3: ${fmtCents(pagoB3)}`);
  }

  const alertas: string[] = [];
  if (restante > 0) alertas.push("🚨 Sin fondos para cubrir el retiro");

  if (b1 < b1Min && b2 > 0) {
    const recarga = Math.min(b1Min - b1, b2);
    b1 += recarga;
    b2 -= recarga;
    acciones.push(`Recargar B1←B2: ${fmtCents(recarga)}`);
  }

  const b2ObjEfectivo = Math.max(b2Obj, b2Min);
  const retRvRegla = ultimoRetRv ?? retRv;
  if (b2 < b2ObjEfectivo && b3 > 0) {
    if (retRvRegla > 0) {
      const recarga = Math.min(b2ObjEfectivo - b2, b3);
      b2 += recarga;
      b3 -= recarga;
      acciones.push(`Recargar B2←B3: ${fmtCents(recarga)}`);
    } else {
      acciones.push("No vender B3 (mercado en baja)");
    }
  }

  if (b2 < b2Min && b3 > 0) {
    const venta = Math.min(b2Min - b2, b3);
    b2 += venta;
    b3 -= venta;
    acciones.push(`⚠️ Venta forzada B3→B2: ${fmtCents(venta)}`);
  }

  const totalPre = b1 + b2 + b3;
  const b3Target = roundHalfUpCents(totalPre * config.pesoObjetivoB3Pct);
  const banda = roundHalfUpCents(totalPre * config.bandaRebalanceoB3Pct);

  if (b3 > b3Target + banda) {
    const exceso = b3 - b3Target;
    b3 -= exceso;
    b2 += exceso;
    acciones.push(`Rebalanceo: vender B3→B2 ${fmtCents(exceso)}`);
  } else if (b3 < b3Target - banda && b2 > b2Min) {
    const compra = Math.min(b3Target - b3, b2 - b2Min);
    b2 -= compra;
    b3 += compra;
    acciones.push(`Rebalanceo: comprar B3←B2 ${fmtCents(compra)}`);
  }

  const total = b1 + b2 + b3;
  return {
    resultado: {
      anio,
      retornoRv: retRv,
      retornoBonos: retB,
      inflacion: infl,
      retiroBase,
      retiroFinal,
      tasaRetiro: tasaActual,
      gkAccion,
      acciones,
      b1,
      b2,
      b3,
      total,
      alertas
    },
    estado: {
      b1,
      b2,
      b3,
      retiroAnual: retiroFinal,
      prevRetRv: retRv,
      prevInfl: infl,
      inflacionAcumulada,
      b1Min,
      b2Min,
      b2Obj,
      umbralRec,
      umbralAum
    }
  };
}
