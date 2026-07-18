import {
  EIGHTH,
  HALF,
  ONE,
  QUARTER,
  ZERO,
  equalFractions,
  isOneOfFractions,
  sumFractions,
  type Fraction,
} from "../fractions.js";

export type BossStep = "compare" | "prove-equivalence" | "restoration-spell" | "complete";

export type SpellAllocation = {
  fire: Fraction;
  ice: Fraction;
  lightning: Fraction;
};

export const EMPTY_SPELL: SpellAllocation = {
  fire: ZERO,
  ice: ZERO,
  lightning: ZERO,
};

export const RESTORATION_SPELL: SpellAllocation = {
  fire: HALF,
  ice: QUARTER,
  lightning: QUARTER,
};

export const SPELL_MEASURES = [ZERO, QUARTER, HALF] as const;

export type BossStepOutcome =
  | {
      kind: "success";
      nextStep: BossStep;
      feedback: string;
    }
  | {
      kind: "denominator-misconception" | "incorrect" | "invalid";
      nextStep: BossStep;
      feedback: string;
    };

export function evaluateBossComparison(piece: unknown): BossStepOutcome {
  if (!isOneOfFractions(piece, [QUARTER, EIGHTH])) {
    return {
      kind: "invalid",
      nextStep: "compare",
      feedback: "Choose one piece from the two identical shields.",
    };
  }

  if (equalFractions(piece, QUARTER)) {
    return {
      kind: "success",
      nextStep: "prove-equivalence",
      feedback: "The quarter shield is larger. Now show how much larger it is.",
    };
  }

  return {
    kind: "denominator-misconception",
    nextStep: "compare",
    feedback: "The eight names more pieces, but every eighth is smaller. Compare the shield areas.",
  };
}

export function evaluateEquivalenceProof(eighthPieces: number): BossStepOutcome {
  if (!Number.isSafeInteger(eighthPieces) || eighthPieces < 0 || eighthPieces > 8) {
    return {
      kind: "invalid",
      nextStep: "prove-equivalence",
      feedback: "Place eighth pieces onto the quarter-shaped outline.",
    };
  }

  if (eighthPieces === 2) {
    return {
      kind: "success",
      nextStep: "restoration-spell",
      feedback: "Exactly: two eighths cover the same area as one quarter.",
    };
  }

  return {
    kind: "incorrect",
    nextStep: "prove-equivalence",
    feedback: "Keep covering the quarter outline with equal eighth pieces—no gaps and no overlaps.",
  };
}

export function isAllowedSpellAllocation(value: SpellAllocation): boolean {
  return (
    isOneOfFractions(value.fire, SPELL_MEASURES) &&
    isOneOfFractions(value.ice, SPELL_MEASURES) &&
    isOneOfFractions(value.lightning, SPELL_MEASURES)
  );
}

export function evaluateRestorationSpell(allocation: SpellAllocation): BossStepOutcome {
  if (!isAllowedSpellAllocation(allocation)) {
    return {
      kind: "invalid",
      nextStep: "restoration-spell",
      feedback: "Use the available half and quarter measures to power the spell.",
    };
  }

  const total = sumFractions([allocation.fire, allocation.ice, allocation.lightning]);
  const matches =
    equalFractions(allocation.fire, RESTORATION_SPELL.fire) &&
    equalFractions(allocation.ice, RESTORATION_SPELL.ice) &&
    equalFractions(allocation.lightning, RESTORATION_SPELL.lightning);

  if (!equalFractions(total, ONE) || !matches) {
    return {
      kind: "incorrect",
      nextStep: "restoration-spell",
      feedback: "The spell needs one whole: one half fire, one quarter ice and one quarter lightning.",
    };
  }

  return {
    kind: "success",
    nextStep: "complete",
    feedback: "The true law shines through. The Dragon Kingdom is whole again!",
  };
}
