export type Cents = number;

function assertSafeInteger(value: number, label: string): asserts value is number {
  if (!Number.isFinite(value) || !Number.isInteger(value)) {
    throw new TypeError(`${label} must be a finite integer`);
  }
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${label} must be a safe integer`);
  }
}

export function assertCents(value: number, label = "cents"): Cents {
  assertSafeInteger(value, label);
  return value;
}

export function roundHalfUpCents(value: number): Cents {
  if (!Number.isFinite(value)) throw new TypeError("money value must be finite");
  const sign = value < 0 ? -1 : 1;
  const abs = Math.abs(value);
  return assertCents(sign * Math.round(abs + Number.EPSILON), "rounded cents");
}

export function dollarsToCents(dollars: number): Cents {
  return roundHalfUpCents(dollars * 100);
}

export function centsToDollars(cents: Cents): number {
  assertCents(cents);
  return cents / 100;
}

export function mulCents(cents: Cents, factor: number): Cents {
  assertCents(cents);
  if (!Number.isFinite(factor)) throw new TypeError("factor must be finite");
  return roundHalfUpCents(cents * factor);
}

export function addCents(a: Cents, b: Cents): Cents {
  assertCents(a, "a");
  assertCents(b, "b");
  return assertCents(a + b, "sum");
}

export function subCents(a: Cents, b: Cents): Cents {
  assertCents(a, "a");
  assertCents(b, "b");
  return assertCents(a - b, "difference");
}
