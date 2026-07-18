import { describe, expect, it } from "vitest";

import {
  EIGHTH,
  HALF,
  QUARTER,
  ZERO,
  canOpenScene,
  createInitialGameState,
  deriveParentReport,
  fraction,
  gameReducer,
  getNextUnlockedScene,
  type GameAction,
  type GameState,
} from "../../src/game/index.js";

function dispatchAll(initial: GameState, actions: readonly GameAction[]): GameState {
  return actions.reduce(gameReducer, initial);
}

function seededRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1_664_525) + 1_013_904_223) >>> 0;
    return value / 0x1_0000_0000;
  };
}

function randomItem<Item>(items: readonly Item[], random: () => number): Item {
  return items[Math.floor(random() * items.length)] as Item;
}

function randomVisibleAction(state: GameState, random: () => number): GameAction {
  if (state.phase === "map") {
    const sceneId = getNextUnlockedScene(state);
    return sceneId === null ? { type: "CONTINUE" } : { type: "OPEN_SCENE", sceneId };
  }
  if (state.phase === "mission") {
    return state.missionAccepted ? { type: "VIEW_REPORT" } : { type: "ACCEPT_MISSION" };
  }
  if (state.phase === "report") {
    return { type: "SET_MUTED", muted: state.settings.muted };
  }

  if (state.activeSceneId !== null && state.completedSceneIds.includes(state.activeSceneId)) {
    return { type: "CONTINUE" };
  }

  switch (state.activeSceneId) {
    case "bakery":
      return { type: "BAKERY_CHOOSE_PIECE", piece: randomItem([QUARTER, EIGHTH], random) };
    case "hangar": {
      if (random() < 0.25) return { type: "HANGAR_CHECK" };
      return {
        type: "HANGAR_ASSIGN_CRYSTAL",
        crystalId: randomItem(["half", "quarter-a", "quarter-b"] as const, random),
        compartmentId: randomItem(["engines", "shields", "navigation"] as const, random),
      };
    }
    case "potion": {
      if (random() < 0.25) return { type: "POTION_BREW" };
      return {
        type: "POTION_SET_AMOUNT",
        ingredientId: randomItem(["moonwater", "stardust", "dragonfruit"] as const, random),
        amount: randomItem([ZERO, QUARTER, HALF, fraction(3, 4)] as const, random),
      };
    }
    case "boss": {
      if (state.boss.step === "compare") {
        return { type: "BOSS_CHOOSE_PIECE", piece: randomItem([QUARTER, EIGHTH], random) };
      }
      if (state.boss.step === "prove-equivalence") {
        return { type: "BOSS_PROVE_EQUIVALENCE", eighthPieces: Math.floor(random() * 5) };
      }
      if (state.boss.step === "restoration-spell" && random() < 0.5) {
        const measures = [ZERO, QUARTER, HALF] as const;
        return {
          type: "BOSS_SET_SPELL",
          fire: randomItem(measures, random),
          ice: randomItem(measures, random),
          lightning: randomItem(measures, random),
        };
      }
      return { type: "BOSS_CAST" };
    }
    case null:
      return { type: "CONTINUE" };
  }
}

const COMPLETE_BAKERY: readonly GameAction[] = [
  { type: "OPEN_SCENE", sceneId: "bakery" },
  { type: "BAKERY_CHOOSE_PIECE", piece: QUARTER },
  { type: "CONTINUE" },
];

const COMPLETE_HANGAR: readonly GameAction[] = [
  { type: "OPEN_SCENE", sceneId: "hangar" },
  { type: "HANGAR_ASSIGN_CRYSTAL", crystalId: "half", compartmentId: "engines" },
  { type: "HANGAR_ASSIGN_CRYSTAL", crystalId: "quarter-a", compartmentId: "shields" },
  {
    type: "HANGAR_ASSIGN_CRYSTAL",
    crystalId: "quarter-b",
    compartmentId: "navigation",
  },
  { type: "HANGAR_CHECK" },
  { type: "CONTINUE" },
];

const COMPLETE_POTION: readonly GameAction[] = [
  { type: "OPEN_SCENE", sceneId: "potion" },
  { type: "POTION_SET_AMOUNT", ingredientId: "moonwater", amount: HALF },
  { type: "POTION_SET_AMOUNT", ingredientId: "stardust", amount: QUARTER },
  { type: "POTION_SET_AMOUNT", ingredientId: "dragonfruit", amount: QUARTER },
  { type: "POTION_BREW" },
  { type: "CONTINUE" },
];

describe("game reducer progression", () => {
  it("tracks the misconception intervention and later correction", () => {
    const state = dispatchAll(createInitialGameState(), [
      { type: "OPEN_SCENE", sceneId: "bakery" },
      { type: "BAKERY_CHOOSE_PIECE", piece: EIGHTH },
      { type: "BAKERY_CHOOSE_PIECE", piece: QUARTER },
    ]);

    expect(state.completedSceneIds).toContain("bakery");
    expect(state.misconception.denominatorSize).toEqual({
      observedCount: 1,
      scaffoldViewed: true,
      correctedAfterScaffold: true,
    });
    expect(state.evidence.some((event) => event.kind === "misconception-observed")).toBe(true);
    expect(
      state.evidence.some(
        (event) =>
          event.kind === "demonstrated" &&
          event.evidenceId === "corrected-denominator-misconception",
      ),
    ).toBe(true);
    expect(deriveParentReport(state).observations[0]).toMatch(
      /initially selected one eighth.*then selected one quarter/i,
    );
  });

  it("gates every location on both completion and semantic evidence", () => {
    let state = createInitialGameState();
    expect(canOpenScene(state, "bakery")).toBe(true);
    expect(canOpenScene(state, "hangar")).toBe(false);

    state = dispatchAll(state, COMPLETE_BAKERY);
    expect(canOpenScene(state, "hangar")).toBe(true);
    expect(canOpenScene(state, "potion")).toBe(false);

    state = dispatchAll(state, COMPLETE_HANGAR);
    expect(canOpenScene(state, "potion")).toBe(true);

    state = dispatchAll(state, COMPLETE_POTION);
    expect(canOpenScene(state, "boss")).toBe(true);
  });

  it("completes the full deterministic child-to-parent path", () => {
    const state = dispatchAll(createInitialGameState(), [
      ...COMPLETE_BAKERY,
      ...COMPLETE_HANGAR,
      ...COMPLETE_POTION,
      { type: "OPEN_SCENE", sceneId: "boss" },
      { type: "BOSS_CHOOSE_PIECE", piece: QUARTER },
      { type: "BOSS_PROVE_EQUIVALENCE", eighthPieces: 2 },
      { type: "BOSS_SET_SPELL", fire: HALF, ice: QUARTER, lightning: QUARTER },
      { type: "BOSS_CAST" },
      { type: "CONTINUE" },
      { type: "ACCEPT_MISSION" },
      { type: "VIEW_REPORT" },
    ]);

    expect(state.phase).toBe("report");
    expect(state.worldRestored).toBe(true);
    expect(state.completedSceneIds).toEqual(["bakery", "hangar", "potion", "boss"]);
    expect(state.restoredLocationIds).toHaveLength(4);

    const report = deriveParentReport(state);
    expect(report.suggestedNextQuest.title).toBe("Equivalent fractions");
    expect(report.observations).toContain(
      "Applied the fraction idea in a different context during the restoration challenge.",
    );
    expect(report.note).toMatch(/observed choices in this session only/i);
    expect(report.note).not.toMatch(/has mastered|mastered the topic/i);
  });

  it("does not let out-of-order or repeated random actions complete a scene", () => {
    const initial = createInitialGameState();
    const blockedBoss = dispatchAll(initial, [
      { type: "OPEN_SCENE", sceneId: "boss" },
      { type: "BOSS_CAST" },
      { type: "BOSS_PROVE_EQUIVALENCE", eighthPieces: 2 },
      { type: "CONTINUE" },
    ]);
    expect(blockedBoss).toEqual(initial);

    const repeatedWrongBakery = dispatchAll(initial, [
      { type: "OPEN_SCENE", sceneId: "bakery" },
      { type: "BAKERY_CHOOSE_PIECE", piece: EIGHTH },
      { type: "BAKERY_CHOOSE_PIECE", piece: EIGHTH },
      { type: "CONTINUE" },
      { type: "HANGAR_CHECK" },
    ]);
    expect(repeatedWrongBakery.completedSceneIds).toEqual([]);
    expect(repeatedWrongBakery.phase).toBe("scene");
    expect(repeatedWrongBakery.activeSceneId).toBe("bakery");
  });

  it("requires all three boss proofs even after prerequisite scenes", () => {
    const beforeBoss = dispatchAll(createInitialGameState(), [
      ...COMPLETE_BAKERY,
      ...COMPLETE_HANGAR,
      ...COMPLETE_POTION,
      { type: "OPEN_SCENE", sceneId: "boss" },
    ]);

    const randomActions = dispatchAll(beforeBoss, [
      { type: "BOSS_CAST" },
      { type: "BOSS_PROVE_EQUIVALENCE", eighthPieces: 2 },
      { type: "BOSS_CHOOSE_PIECE", piece: EIGHTH },
      { type: "BOSS_SET_SPELL", fire: HALF, ice: QUARTER, lightning: QUARTER },
      { type: "BOSS_CAST" },
      { type: "CONTINUE" },
    ]);

    expect(randomActions.boss.step).toBe("compare");
    expect(randomActions.completedSceneIds).not.toContain("boss");
    expect(randomActions.worldRestored).toBe(false);
  });

  it("keeps seeded random clicking below the validated completion threshold", () => {
    const runs = 100;
    let completions = 0;

    for (let seed = 1; seed <= runs; seed += 1) {
      const random = seededRandom(seed);
      let state = createInitialGameState();
      for (let click = 0; click < 80; click += 1) {
        state = gameReducer(state, randomVisibleAction(state, random));
      }
      if (state.phase === "report") completions += 1;
    }

    expect(completions / runs).toBeLessThanOrEqual(0.1);
  });

  it("keeps accessibility settings while resetting session evidence", () => {
    const changed = dispatchAll(createInitialGameState(), [
      { type: "SET_MUTED", muted: true },
      { type: "SET_REDUCED_MOTION", reducedMotion: true },
      ...COMPLETE_BAKERY,
      { type: "RESET_GAME" },
    ]);

    expect(changed.settings).toEqual({ muted: true, reducedMotion: true });
    expect(changed.completedSceneIds).toEqual([]);
    expect(changed.evidence).toEqual([]);
  });

  it("resets only the unfinished active scene while preserving its evidence", () => {
    const beforeReset = dispatchAll(createInitialGameState({ muted: true }), [
      { type: "OPEN_SCENE", sceneId: "bakery" },
      { type: "BAKERY_CHOOSE_PIECE", piece: EIGHTH },
    ]);
    const afterReset = gameReducer(beforeReset, { type: "RESET_SCENE" });

    expect(afterReset.bakery.selectedPiece).toBeNull();
    expect(afterReset.bakery.status).toBe("ready");
    expect(afterReset.bakery.scaffoldVisible).toBe(true);
    expect(afterReset.evidence).toEqual(beforeReset.evidence);
    expect(afterReset.attemptsByScene).toEqual(beforeReset.attemptsByScene);
    expect(afterReset.settings.muted).toBe(true);
  });
});
