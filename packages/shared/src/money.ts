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

export function formatMoneyUSD(cents: number): string {
  moneyCentsSchema.parse(cents);
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export function parseMoneyUSD(input: string | number): number {
  if (typeof input === "number") return roundHalfUpCents(input * 100);
  const cleaned = input.replace(/\s/g, "").replace(/[^\d.-]/g, "");
  if (!cleaned || cleaned === "-" || cleaned === "." || cleaned === "-.") {
    throw new TypeError("invalid money amount");
  }

  const normalized = cleaned.replace(/(?!^)-/g, "");
  const parts = normalized.split(".");
  const safe =
    parts.length <= 2 ? normalized : `${parts.slice(0, -1).join("")}.${parts.at(-1) ?? ""}`;
  const value = Number(safe);
  if (!Number.isFinite(value)) throw new TypeError("invalid money amount");
  return roundHalfUpCents(value * 100);
}

export const formatMoneyAR = formatMoneyUSD;
export const parseMoneyAR = parseMoneyUSD;
