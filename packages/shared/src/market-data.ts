import { z } from "zod";

export const yearSchema = z.number().int().min(1900).max(2200);
export const rateSchema = z.number().finite();
export const marketSeriesSchema = z.record(z.string().regex(/^\d{4}$/), rateSchema).superRefine((obj, ctx) => {
  const years = Object.keys(obj).map(Number);
  const seen = new Set<number>();
  for (const y of years) {
    if (seen.has(y)) ctx.addIssue({ code: z.ZodIssueCode.custom, message: `duplicate year ${y}` });
    seen.add(y);
    if (!Number.isFinite(obj[String(y)])) ctx.addIssue({ code: z.ZodIssueCode.custom, message: `invalid value for year ${y}` });
  }
});

export type MarketSeries = Record<string, number>;

export const presetNameSchema = z.enum(["SPY", "QQQ"]);
export type PresetName = z.infer<typeof presetNameSchema>;
