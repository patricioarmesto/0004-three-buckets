import { z } from "zod";
import { moneyCentsSchema } from "./money";
import { marketSeriesSchema, presetNameSchema } from "./market-data";

export const configSchema = z.object({
  capitalInicial: moneyCentsSchema.optional(),
  pesoB1MesesEsenciales: z.number().int().positive().optional(),
  pesoObjetivoB2Pct: z.number().finite().optional(),
  umbralVentaForzadaB2Meses: z.number().int().positive().optional(),
  bandaRebalanceoB3Pct: z.number().finite().optional(),
  pesoObjetivoB3Pct: z.number().finite().optional(),
  retiroMensualObjetivo: moneyCentsSchema.optional(),
  gastosEsencialesMensuales: moneyCentsSchema.optional(),
  gkUmbralPreservacion: z.number().finite().optional(),
  gkUmbralProsperidad: z.number().finite().optional(),
  gkRecortePct: z.number().finite().optional(),
  gkAumentoPct: z.number().finite().optional(),
  gkAniosMinimosPreservacion: z.number().int().min(0).optional(),
  retornoB1Pct: z.number().finite().optional()
}).strict();

export const scenarioSchema = z.object({
  preset: presetNameSchema.default("SPY"),
  anioInicio: z.number().int(),
  anioFin: z.number().int(),
  config: configSchema.default({}),
  customEquity: marketSeriesSchema.optional(),
  customBonos: marketSeriesSchema.optional(),
  customInflacion: marketSeriesSchema.optional()
}).strict();

export type Scenario = z.infer<typeof scenarioSchema>;

export const simulateRequestSchema = scenarioSchema;
export type SimulateRequest = z.infer<typeof simulateRequestSchema>;

export const planNextYearRequestSchema = z.object({
  config: configSchema.default({}),
  b1: moneyCentsSchema,
  b2: moneyCentsSchema,
  b3: moneyCentsSchema,
  retiroMensual: moneyCentsSchema,
  gastosEsenciales: moneyCentsSchema,
  aniosRestantes: z.number().int().min(0),
  prevRetRv: z.number().finite(),
  anio: z.number().int().optional()
}).strict();

export type PlanNextYearRequest = z.infer<typeof planNextYearRequestSchema>;
