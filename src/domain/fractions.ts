import { z } from "zod";

/** A finite, exact rational value represented by safe integers. */
export const fractionSchema = z
  .strictObject({
    numerator: z.number().int().safe().nonnegative(),
    denominator: z.number().int().safe().positive(),
  })
  .readonly();

export type Fraction = z.infer<typeof fractionSchema>;

const MAX_SAFE_BIGINT = BigInt(Number.MAX_SAFE_INTEGER);

function absolute(value: bigint): bigint {
  return value < 0n ? -value : value;
}

function greatestCommonDivisor(left: bigint, right: bigint): bigint {
  let a = absolute(left);
  let b = absolute(right);

  while (b !== 0n) {
    const remainder = a % b;
    a = b;
    b = remainder;
  }

  return a === 0n ? 1n : a;
}

function toSafeNumber(value: bigint, label: string): number {
  if (value > MAX_SAFE_BIGINT || value < -MAX_SAFE_BIGINT) {
    throw new RangeError(`${label} exceeds JavaScript's safe integer range.`);
  }
  return Number(value);
}

/** Create and reduce a non-negative fraction. */
export function fraction(numerator: number, denominator: number): Fraction {
  return normalizeFraction({ numerator, denominator });
}

/** Validate and reduce a fraction to its canonical form. */
export function normalizeFraction(value: Fraction): Fraction {
  const parsed = fractionSchema.parse(value);
  const numerator = BigInt(parsed.numerator);
  const denominator = BigInt(parsed.denominator);
  const divisor = greatestCommonDivisor(numerator, denominator);

  return Object.freeze({
    numerator: toSafeNumber(numerator / divisor, "Fraction numerator"),
    denominator: toSafeNumber(denominator / divisor, "Fraction denominator"),
  });
}

/** Compare two fractions without converting them to floating point. */
export function compareFractions(left: Fraction, right: Fraction): -1 | 0 | 1 {
  const a = fractionSchema.parse(left);
  const b = fractionSchema.parse(right);
  const leftProduct = BigInt(a.numerator) * BigInt(b.denominator);
  const rightProduct = BigInt(b.numerator) * BigInt(a.denominator);

  if (leftProduct < rightProduct) return -1;
  if (leftProduct > rightProduct) return 1;
  return 0;
}

export function equalFractions(left: Fraction, right: Fraction): boolean {
  return compareFractions(left, right) === 0;
}

/** Add two fractions exactly and return the reduced result. */
export function addFractions(left: Fraction, right: Fraction): Fraction {
  const a = fractionSchema.parse(left);
  const b = fractionSchema.parse(right);
  const numerator =
    BigInt(a.numerator) * BigInt(b.denominator) +
    BigInt(b.numerator) * BigInt(a.denominator);
  const denominator = BigInt(a.denominator) * BigInt(b.denominator);
  const divisor = greatestCommonDivisor(numerator, denominator);

  return Object.freeze({
    numerator: toSafeNumber(numerator / divisor, "Fraction sum numerator"),
    denominator: toSafeNumber(denominator / divisor, "Fraction sum denominator"),
  });
}

export function sumFractions(values: readonly Fraction[]): Fraction {
  return values.reduce<Fraction>(addFractions, fraction(0, 1));
}

/** Check whether a fraction equals one whole, or another exact target. */
export function isWhole(
  value: Fraction,
  target: Fraction = fraction(1, 1),
): boolean {
  return equalFractions(value, target);
}

export function formatFraction(value: Fraction): string {
  const parsed = fractionSchema.parse(value);
  return `${parsed.numerator}/${parsed.denominator}`;
}
