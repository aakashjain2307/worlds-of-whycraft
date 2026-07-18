import {
  EIGHTH,
  QUARTER,
  compareFractions,
  equalFractions,
  isOneOfFractions,
  type Fraction,
} from "../fractions.js";

export const BAKERY_WHOLE_ID = "bakery-identical-cake";
export const BAKERY_CHOICES = [QUARTER, EIGHTH] as const;

export type BakeryOutcome =
  | {
      kind: "success";
      chosen: Fraction;
      larger: Fraction;
      feedback: string;
    }
  | {
      kind: "denominator-misconception";
      chosen: Fraction;
      larger: Fraction;
      scaffoldingMode: "remove-notation-and-split-identical-wholes";
      feedback: string;
    }
  | {
      kind: "invalid";
      feedback: string;
    };

export function evaluateBakeryChoice(chosen: unknown): BakeryOutcome {
  if (!isOneOfFractions(chosen, BAKERY_CHOICES)) {
    return {
      kind: "invalid",
      feedback: "Choose one piece from either of the two equal cakes.",
    };
  }

  if (equalFractions(chosen, QUARTER)) {
    return {
      kind: "success",
      chosen,
      larger: QUARTER,
      feedback: "That quarter is the larger piece. The baby dragon has a proper meal!",
    };
  }

  return {
    kind: "denominator-misconception",
    chosen,
    larger: QUARTER,
    scaffoldingMode: "remove-notation-and-split-identical-wholes",
    feedback:
      "Eight pieces sounds like more—but splitting the same cake again made every piece smaller.",
  };
}

export function bakeryHasUnambiguousLargerPiece(): boolean {
  return compareFractions(QUARTER, EIGHTH) === 1;
}
