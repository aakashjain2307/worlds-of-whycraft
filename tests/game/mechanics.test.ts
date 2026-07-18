import { describe, expect, it } from "vitest";

import {
  EIGHTH,
  HALF,
  QUARTER,
  assignCrystal,
  evaluateBakeryChoice,
  evaluateBossComparison,
  evaluateEquivalenceProof,
  evaluateHangarAllocation,
  evaluatePotion,
  evaluateRestorationSpell,
  fraction,
  potionTotal,
} from "../../src/game/index.js";

describe("showcase scene mechanics", () => {
  it("identifies the denominator misconception without treating it as success", () => {
    expect(evaluateBakeryChoice(EIGHTH).kind).toBe("denominator-misconception");
    expect(evaluateBakeryChoice(QUARTER).kind).toBe("success");
  });

  it("requires the exact skyship allocation", () => {
    let assignments = assignCrystal({}, "half", "shields");
    assignments = assignCrystal(assignments, "quarter-a", "engines");
    assignments = assignCrystal(assignments, "quarter-b", "navigation");
    expect(evaluateHangarAllocation(assignments).kind).toBe("grounded");

    assignments = assignCrystal({}, "half", "engines");
    assignments = assignCrystal(assignments, "quarter-a", "shields");
    assignments = assignCrystal(assignments, "quarter-b", "navigation");
    expect(evaluateHangarAllocation(assignments).kind).toBe("success");
  });

  it("moves a crystal instead of duplicating its power", () => {
    let assignments = assignCrystal({}, "half", "engines");
    assignments = assignCrystal(assignments, "half", "shields");
    expect(assignments.engines).toBeUndefined();
    expect(assignments.shields).toBe("half");
    expect(evaluateHangarAllocation(assignments).kind).toBe("incomplete");
  });

  it("requires both a whole potion and the intended ingredient ratios", () => {
    const wrongRatio = {
      moonwater: QUARTER,
      stardust: HALF,
      dragonfruit: QUARTER,
    };
    expect(potionTotal(wrongRatio)).toEqual(fraction(1, 1));
    expect(evaluatePotion(wrongRatio).kind).toBe("wrong-ratio");

    expect(
      evaluatePotion({ moonwater: HALF, stardust: QUARTER, dragonfruit: QUARTER }).kind,
    ).toBe("success");
  });

  it("makes the boss a three-representation transfer challenge", () => {
    expect(evaluateBossComparison(EIGHTH).kind).toBe("denominator-misconception");
    expect(evaluateBossComparison(QUARTER).nextStep).toBe("prove-equivalence");
    expect(evaluateEquivalenceProof(1).kind).toBe("incorrect");
    expect(evaluateEquivalenceProof(2).nextStep).toBe("restoration-spell");
    expect(
      evaluateRestorationSpell({ fire: QUARTER, ice: HALF, lightning: QUARTER }).kind,
    ).toBe("incorrect");
    expect(
      evaluateRestorationSpell({ fire: HALF, ice: QUARTER, lightning: QUARTER }).kind,
    ).toBe("success");
  });
});
