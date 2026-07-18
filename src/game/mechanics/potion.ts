import {
  HALF,
  ONE,
  QUARTER,
  ZERO,
  compareFractions,
  equalFractions,
  fraction,
  isOneOfFractions,
  sumFractions,
  type Fraction,
} from "../fractions.js";

export type IngredientId = "moonwater" | "stardust" | "dragonfruit";
export type PotionAmounts = Partial<Record<IngredientId, Fraction>>;

export const POTION_REQUIREMENTS: Readonly<Record<IngredientId, Fraction>> = {
  moonwater: HALF,
  stardust: QUARTER,
  dragonfruit: QUARTER,
};

export const POTION_MEASURES = [ZERO, QUARTER, HALF, fraction(3, 4)] as const;

const INGREDIENTS: readonly IngredientId[] = ["moonwater", "stardust", "dragonfruit"];

export type PotionOutcome =
  | { kind: "success"; reaction: "golden-spiral"; feedback: string }
  | {
      kind: "incomplete" | "underfilled" | "overfilled" | "wrong-ratio";
      reaction: "bubbles" | "smoke-puff" | "frog-cloud" | "colour-shift";
      feedback: string;
    };

export function setPotionAmount(
  amounts: PotionAmounts,
  ingredientId: IngredientId,
  amount: unknown,
): PotionAmounts {
  if (!isOneOfFractions(amount, POTION_MEASURES)) {
    return amounts;
  }

  return { ...amounts, [ingredientId]: amount };
}

export function potionTotal(amounts: PotionAmounts): Fraction {
  return sumFractions(INGREDIENTS.map((id) => amounts[id] ?? ZERO));
}

export function evaluatePotion(amounts: PotionAmounts): PotionOutcome {
  if (INGREDIENTS.some((ingredient) => amounts[ingredient] === undefined)) {
    return {
      kind: "incomplete",
      reaction: "bubbles",
      feedback: "Measure all three ingredients before you finish the potion.",
    };
  }

  const total = potionTotal(amounts);
  if (compareFractions(total, ONE) < 0) {
    return {
      kind: "underfilled",
      reaction: "bubbles",
      feedback: "The cauldron bubbles softly. The measures do not make one whole yet.",
    };
  }

  if (compareFractions(total, ONE) > 0) {
    return {
      kind: "overfilled",
      reaction: "smoke-puff",
      feedback: "Puff! That is more than one whole. Try smaller measures.",
    };
  }

  const exactRecipe = INGREDIENTS.every((ingredient) =>
    equalFractions(amounts[ingredient] ?? ZERO, POTION_REQUIREMENTS[ingredient]),
  );

  if (!exactRecipe) {
    return {
      kind: "wrong-ratio",
      reaction: "frog-cloud",
      feedback: "A frog-shaped cloud appears! The total is whole, but each ingredient needs its own share.",
    };
  }

  return {
    kind: "success",
    reaction: "golden-spiral",
    feedback: "One complete potion! One half and two quarters make one whole.",
  };
}
