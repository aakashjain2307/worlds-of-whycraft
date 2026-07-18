import {
  HALF,
  ONE,
  QUARTER,
  ZERO,
  compareFractions,
  equalFractions,
  sumFractions,
  type Fraction,
} from "../fractions.js";

export type HangarCompartmentId = "engines" | "shields" | "navigation";
export type CrystalId = "half" | "quarter-a" | "quarter-b";
export type HangarAssignments = Partial<Record<HangarCompartmentId, CrystalId>>;

export const CRYSTAL_VALUES: Readonly<Record<CrystalId, Fraction>> = {
  half: HALF,
  "quarter-a": QUARTER,
  "quarter-b": QUARTER,
};

export const HANGAR_REQUIREMENTS: Readonly<Record<HangarCompartmentId, Fraction>> = {
  engines: HALF,
  shields: QUARTER,
  navigation: QUARTER,
};

const COMPARTMENTS: readonly HangarCompartmentId[] = [
  "engines",
  "shields",
  "navigation",
];

export type HangarOutcome =
  | { kind: "success"; feedback: string }
  | {
      kind: "incomplete" | "grounded" | "meteor-bounce" | "navigation-wobble" | "overloaded";
      feedback: string;
    };

export function assignCrystal(
  assignments: HangarAssignments,
  crystalId: CrystalId,
  compartmentId: HangarCompartmentId,
): HangarAssignments {
  const next: HangarAssignments = {};

  for (const compartment of COMPARTMENTS) {
    const assigned = assignments[compartment];
    if (assigned !== crystalId && compartment !== compartmentId && assigned !== undefined) {
      next[compartment] = assigned;
    }
  }

  next[compartmentId] = crystalId;
  return next;
}

export function valueInCompartment(
  assignments: HangarAssignments,
  compartmentId: HangarCompartmentId,
): Fraction {
  const crystalId = assignments[compartmentId];
  return crystalId === undefined ? ZERO : CRYSTAL_VALUES[crystalId];
}

export function totalAssignedPower(assignments: HangarAssignments): Fraction {
  return sumFractions(
    COMPARTMENTS.map((compartment) => valueInCompartment(assignments, compartment)),
  );
}

export function evaluateHangarAllocation(assignments: HangarAssignments): HangarOutcome {
  if (COMPARTMENTS.some((compartment) => assignments[compartment] === undefined)) {
    return {
      kind: "incomplete",
      feedback: "Every system needs a crystal before the launch check.",
    };
  }

  const total = totalAssignedPower(assignments);
  if (compareFractions(total, ONE) > 0) {
    return {
      kind: "overloaded",
      feedback: "The skyship is comically overloaded. Bring the power back to one whole.",
    };
  }

  const engines = valueInCompartment(assignments, "engines");
  if (compareFractions(engines, HANGAR_REQUIREMENTS.engines) < 0) {
    return {
      kind: "grounded",
      feedback: "The engines cough—they need one half of the ship's power.",
    };
  }

  const shields = valueInCompartment(assignments, "shields");
  if (!equalFractions(shields, HANGAR_REQUIREMENTS.shields)) {
    return {
      kind: "meteor-bounce",
      feedback: "Boing! The shield needs exactly one quarter of the power.",
    };
  }

  const navigation = valueInCompartment(assignments, "navigation");
  if (!equalFractions(navigation, HANGAR_REQUIREMENTS.navigation)) {
    return {
      kind: "navigation-wobble",
      feedback: "The compass wobbles. Navigation needs exactly one quarter.",
    };
  }

  if (!equalFractions(engines, HANGAR_REQUIREMENTS.engines) || !equalFractions(total, ONE)) {
    return {
      kind: "overloaded",
      feedback: "The power must make one whole: one half and two quarters.",
    };
  }

  return {
    kind: "success",
    feedback: "All three systems glow. The skyship is ready to launch!",
  };
}
