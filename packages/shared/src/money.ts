import { z } from "zod";

export const moneyCentsSchema = z.number().int().safe();

export function roundHalfUpCents(value: number): number {
  if (!Number.isFinite(value)) throw new TypeError("money value must be finite");
  const sign = value < 0 ? -1 : 1;
  const abs = Math.abs(value);
  const rounded = sign * Math.round(abs + Number.EPSILON);
  if (!Number.isSafeInteger(rounded)) throw new RangeError("money must be a safe integer");
  return rounded;
}

export function dollarInputToCents(input: string | number): number {
  const value = typeof input === "number" ? input : Number(String(input).replace(/[$,\s]/g, ""));
  if (!Number.isFinite(value)) throw new TypeError("invalid dollar amount");
  return roundHalfUpCents(value * 100);
}

export function centsToDollarString(cents: number): string {
  moneyCentsSchema.parse(cents);
  return (cents / 100).toFixed(2);
}
