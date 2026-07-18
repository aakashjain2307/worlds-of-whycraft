import {
  addFractions,
  compareFractions,
  equalFractions,
  formatFraction,
  fraction,
  fractionSchema,
  isWhole,
  normalizeFraction,
  sumFractions,
  type Fraction,
} from "../domain/fractions.js";

export type { Fraction };
export {
  addFractions,
  compareFractions,
  equalFractions,
  formatFraction,
  fraction,
  isWhole,
  normalizeFraction,
  sumFractions,
};

export const ZERO = fraction(0, 1);
export const ONE = fraction(1, 1);
export const HALF = fraction(1, 2);
export const QUARTER = fraction(1, 4);
export const EIGHTH = fraction(1, 8);

/** Keeps reducer inputs inside the same runtime-validation boundary as adventure data. */
export function isFraction(value: unknown): value is Fraction {
  return fractionSchema.safeParse(value).success;
}

export function isOneOfFractions(
  value: unknown,
  choices: readonly Fraction[],
): value is Fraction {
  return isFraction(value) && choices.some((choice) => equalFractions(value, choice));
}
