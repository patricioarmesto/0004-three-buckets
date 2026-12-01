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

export function formatMoneyAR(cents: number): string {
  moneyCentsSchema.parse(cents);
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(cents / 100);
}

export function parseMoneyAR(input: string | number): number {
  if (typeof input === "number") return roundHalfUpCents(input * 100);
  const cleaned = input
    .replace(/\s/g, "")
    .replace(/[^\d,.-]/g, "");
  if (!cleaned) throw new TypeError("invalid money amount");

  const lastComma = cleaned.lastIndexOf(",");
  const lastDot = cleaned.lastIndexOf(".");
  let normalized = cleaned;

  if (lastComma !== -1 && lastDot !== -1) {
    if (lastComma > lastDot) normalized = cleaned.replace(/\./g, "").replace(",", ".");
    else normalized = cleaned.replace(/,/g, "");
  } else if (lastComma !== -1) {
    const parts = cleaned.split(",");
    normalized = parts.length === 2 && (parts[1]?.length ?? 0) <= 2 ? cleaned.replace(",", ".") : cleaned.replace(/,/g, "");
  } else if (lastDot !== -1) {
    const parts = cleaned.split(".");
    normalized = parts.length === 2 && (parts[1]?.length ?? 0) <= 2 ? cleaned : cleaned.replace(/\./g, "");
  }

  const value = Number(normalized);
  if (!Number.isFinite(value)) throw new TypeError("invalid money amount");
  return roundHalfUpCents(value * 100);
}
