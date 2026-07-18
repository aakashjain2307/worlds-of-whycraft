import { addDemonstrationOnce, appendEvidence, hasEvidence } from "./evidence.js";
import { EMPTY_SPELL, evaluateBossComparison, evaluateEquivalenceProof, evaluateRestorationSpell, isAllowedSpellAllocation } from "./mechanics/boss.js";
import { evaluateBakeryChoice } from "./mechanics/bakery.js";
import {
  CRYSTAL_VALUES,
  HANGAR_REQUIREMENTS,
  assignCrystal,
  evaluateHangarAllocation,
  type HangarCompartmentId,
} from "./mechanics/hangar.js";
import {
  POTION_REQUIREMENTS,
  evaluatePotion,
  setPotionAmount,
  type IngredientId,
} from "./mechanics/potion.js";
import { SCENE_LOCATION, canOpenScene, isSceneComplete } from "./progression.js";
import type {
  EvidenceId,
  GameAction,
  GameSettings,
  GameState,
  QuestSceneId,
} from "./types.js";

const DEFAULT_SETTINGS: GameSettings = {
  muted: false,
  reducedMotion: false,
};

export function createInitialGameState(settings: Partial<GameSettings> = {}): GameState {
  return {
    phase: "map",
    activeSceneId: null,
    completedSceneIds: [],
    restoredLocationIds: [],
    attemptsByScene: {
      bakery: 0,
      hangar: 0,
      potion: 0,
      boss: 0,
    },
    evidence: [],
    misconception: {
      denominatorSize: {
        observedCount: 0,
        scaffoldViewed: false,
        correctedAfterScaffold: false,
      },
    },
    bakery: {
      status: "ready",
      selectedPiece: null,
      scaffoldVisible: false,
      feedback: null,
    },
    hangar: {
      status: "ready",
      assignments: {},
      lastOutcome: null,
      feedback: null,
    },
    potion: {
      status: "ready",
      amounts: {},
      lastOutcome: null,
      reaction: null,
      feedback: null,
    },
    boss: {
      status: "ready",
      step: "compare",
      selectedPiece: null,
      eighthPiecesInProof: null,
      spell: EMPTY_SPELL,
      feedback: null,
    },
    worldRestored: false,
    missionAccepted: false,
    settings: { ...DEFAULT_SETTINGS, ...settings },
  };
}

function recordAttempt(state: GameState, sceneId: QuestSceneId, result: string): GameState {
  const attempt = state.attemptsByScene[sceneId] + 1;
  return {
    ...state,
    attemptsByScene: { ...state.attemptsByScene, [sceneId]: attempt },
    evidence: appendEvidence(state.evidence, {
      kind: "attempt",
      sceneId,
      result,
      attempt,
    }),
  };
}

function recordDemonstration(
  state: GameState,
  sceneId: QuestSceneId,
  evidenceId: EvidenceId,
  withScaffold = false,
): GameState {
  return {
    ...state,
    evidence: addDemonstrationOnce(state.evidence, sceneId, evidenceId, withScaffold),
  };
}

function recordDenominatorMisconception(
  state: GameState,
  sceneId: "bakery" | "boss",
): GameState {
  let evidence = appendEvidence(state.evidence, {
    kind: "misconception-observed",
    sceneId,
    misconceptionId: "denominator-size-means-piece-size",
  });

  const alreadyScaffolded = state.misconception.denominatorSize.scaffoldViewed;
  if (!alreadyScaffolded) {
    evidence = appendEvidence(evidence, {
      kind: "scaffold-viewed",
      sceneId,
      scaffoldingMode: "remove-notation-and-split-identical-wholes",
    });
  }

  return {
    ...state,
    evidence,
    misconception: {
      denominatorSize: {
        ...state.misconception.denominatorSize,
        observedCount: state.misconception.denominatorSize.observedCount + 1,
        scaffoldViewed: true,
      },
    },
  };
}

function markSceneComplete(state: GameState, sceneId: QuestSceneId): GameState {
  if (isSceneComplete(state, sceneId)) {
    return state;
  }

  return {
    ...state,
    completedSceneIds: [...state.completedSceneIds, sceneId],
    restoredLocationIds: [...state.restoredLocationIds, SCENE_LOCATION[sceneId]],
    evidence: appendEvidence(state.evidence, {
      kind: "scene-completed",
      sceneId,
      attempts: state.attemptsByScene[sceneId],
    }),
  };
}

function active(state: GameState, sceneId: QuestSceneId): boolean {
  return state.phase === "scene" && state.activeSceneId === sceneId;
}

function isIngredientId(value: string): value is IngredientId {
  return value === "moonwater" || value === "stardust" || value === "dragonfruit";
}

function isCompartmentId(value: string): value is HangarCompartmentId {
  return value === "engines" || value === "shields" || value === "navigation";
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "OPEN_SCENE": {
      if (!canOpenScene(state, action.sceneId)) {
        return state;
      }
      return { ...state, phase: "scene", activeSceneId: action.sceneId };
    }

    case "BAKERY_CHOOSE_PIECE": {
      if (!active(state, "bakery") || state.bakery.status === "success") {
        return state;
      }

      const outcome = evaluateBakeryChoice(action.piece);
      if (outcome.kind === "invalid") {
        return {
          ...state,
          bakery: {
            ...state.bakery,
            feedback: { tone: "neutral", message: outcome.feedback },
          },
        };
      }

      let next = recordAttempt(
        {
          ...state,
          bakery: {
            ...state.bakery,
            selectedPiece: outcome.chosen,
            feedback: {
              tone: outcome.kind === "success" ? "success" : "discovery",
              message: outcome.feedback,
              effect: outcome.kind === "success" ? "dragon-fed" : "compare-identical-wholes",
            },
          },
        },
        "bakery",
        outcome.kind,
      );

      if (outcome.kind === "denominator-misconception") {
        next = recordDenominatorMisconception(next, "bakery");
        return {
          ...next,
          bakery: { ...next.bakery, status: "intervention", scaffoldVisible: true },
        };
      }

      const hadScaffold = next.misconception.denominatorSize.scaffoldViewed;
      next = recordDemonstration(
        {
          ...next,
          bakery: { ...next.bakery, status: "success", scaffoldVisible: false },
        },
        "bakery",
        "compared-quarter-and-eighth",
        hadScaffold,
      );

      if (hadScaffold) {
        next = recordDemonstration(
          {
            ...next,
            misconception: {
              denominatorSize: {
                ...next.misconception.denominatorSize,
                correctedAfterScaffold: true,
              },
            },
          },
          "bakery",
          "corrected-denominator-misconception",
          true,
        );
      }

      return markSceneComplete(next, "bakery");
    }

    case "HANGAR_ASSIGN_CRYSTAL": {
      if (
        !active(state, "hangar") ||
        state.hangar.status === "success" ||
        !Object.hasOwn(CRYSTAL_VALUES, action.crystalId) ||
        !isCompartmentId(action.compartmentId)
      ) {
        return state;
      }

      return {
        ...state,
        hangar: {
          ...state.hangar,
          assignments: assignCrystal(
            state.hangar.assignments,
            action.crystalId,
            action.compartmentId,
          ),
          lastOutcome: null,
          feedback: null,
        },
      };
    }

    case "HANGAR_CHECK": {
      if (!active(state, "hangar") || state.hangar.status === "success") {
        return state;
      }

      const outcome = evaluateHangarAllocation(state.hangar.assignments);
      let next = recordAttempt(
        {
          ...state,
          hangar: {
            ...state.hangar,
            status: outcome.kind === "success" ? "success" : "ready",
            lastOutcome: outcome.kind,
            feedback: {
              tone: outcome.kind === "success" ? "success" : "discovery",
              message: outcome.feedback,
              effect: outcome.kind,
            },
          },
        },
        "hangar",
        outcome.kind,
      );

      if (outcome.kind !== "success") {
        return next;
      }

      next = recordDemonstration(next, "hangar", "allocated-one-whole");
      return markSceneComplete(next, "hangar");
    }

    case "POTION_SET_AMOUNT": {
      if (
        !active(state, "potion") ||
        state.potion.status === "success" ||
        !isIngredientId(action.ingredientId)
      ) {
        return state;
      }

      const amounts = setPotionAmount(
        state.potion.amounts,
        action.ingredientId,
        action.amount,
      );
      if (amounts === state.potion.amounts) {
        return state;
      }

      return {
        ...state,
        potion: {
          ...state.potion,
          amounts,
          lastOutcome: null,
          reaction: null,
          feedback: null,
        },
      };
    }

    case "POTION_BREW": {
      if (!active(state, "potion") || state.potion.status === "success") {
        return state;
      }

      const outcome = evaluatePotion(state.potion.amounts);
      let next = recordAttempt(
        {
          ...state,
          potion: {
            ...state.potion,
            status: outcome.kind === "success" ? "success" : "ready",
            lastOutcome: outcome.kind,
            reaction: outcome.reaction,
            feedback: {
              tone: outcome.kind === "success" ? "success" : "discovery",
              message: outcome.feedback,
              effect: outcome.reaction,
            },
          },
        },
        "potion",
        outcome.kind,
      );

      if (outcome.kind !== "success") {
        return next;
      }

      next = recordDemonstration(next, "potion", "constructed-one-whole");
      return markSceneComplete(next, "potion");
    }

    case "BOSS_CHOOSE_PIECE": {
      if (!active(state, "boss") || state.boss.step !== "compare") {
        return state;
      }

      const outcome = evaluateBossComparison(action.piece);
      if (outcome.kind === "invalid") {
        return state;
      }

      let next = recordAttempt(
        {
          ...state,
          boss: {
            ...state.boss,
            status: outcome.kind === "denominator-misconception" ? "intervention" : "ready",
            step: outcome.nextStep,
            selectedPiece: action.piece,
            feedback: {
              tone: outcome.kind === "success" ? "success" : "discovery",
              message: outcome.feedback,
              effect: outcome.kind === "success" ? "law-crack-one" : "compare-shield-areas",
            },
          },
        },
        "boss",
        `compare:${outcome.kind}`,
      );

      if (outcome.kind === "denominator-misconception") {
        return recordDenominatorMisconception(next, "boss");
      }

      return recordDemonstration(next, "boss", "boss-compared-parts");
    }

    case "BOSS_PROVE_EQUIVALENCE": {
      if (!active(state, "boss") || state.boss.step !== "prove-equivalence") {
        return state;
      }

      const outcome = evaluateEquivalenceProof(action.eighthPieces);
      if (outcome.kind === "invalid") {
        return state;
      }

      let next = recordAttempt(
        {
          ...state,
          boss: {
            ...state.boss,
            status: "ready",
            step: outcome.nextStep,
            eighthPiecesInProof: action.eighthPieces,
            feedback: {
              tone: outcome.kind === "success" ? "success" : "discovery",
              message: outcome.feedback,
              effect: outcome.kind === "success" ? "law-crack-two" : "proof-does-not-fit",
            },
          },
        },
        "boss",
        `proof:${outcome.kind}`,
      );

      if (outcome.kind === "success") {
        next = recordDemonstration(next, "boss", "boss-proved-equivalence");
      }
      return next;
    }

    case "BOSS_SET_SPELL": {
      if (!active(state, "boss") || state.boss.step !== "restoration-spell") {
        return state;
      }

      const spell = {
        fire: action.fire,
        ice: action.ice,
        lightning: action.lightning,
      };
      if (!isAllowedSpellAllocation(spell)) {
        return state;
      }

      return {
        ...state,
        boss: { ...state.boss, spell, feedback: null },
      };
    }

    case "BOSS_CAST": {
      if (!active(state, "boss") || state.boss.step !== "restoration-spell") {
        return state;
      }

      const outcome = evaluateRestorationSpell(state.boss.spell);
      let next = recordAttempt(
        {
          ...state,
          boss: {
            ...state.boss,
            status: outcome.kind === "success" ? "success" : "ready",
            step: outcome.nextStep,
            feedback: {
              tone: outcome.kind === "success" ? "success" : "discovery",
              message: outcome.feedback,
              effect: outcome.kind === "success" ? "restore-world" : "spell-fizzles",
            },
          },
        },
        "boss",
        `spell:${outcome.kind}`,
      );

      if (outcome.kind !== "success") {
        return next;
      }

      if (!hasEvidence(next.evidence, "applied-fractions-in-transfer")) {
        next = {
          ...next,
          evidence: appendEvidence(next.evidence, {
            kind: "transfer-completed",
            sceneId: "boss",
            evidenceId: "applied-fractions-in-transfer",
            steps: 3,
          }),
        };
      }
      next = markSceneComplete(next, "boss");
      return { ...next, worldRestored: true };
    }

    case "RESET_SCENE": {
      if (
        state.phase !== "scene" ||
        state.activeSceneId === null ||
        isSceneComplete(state, state.activeSceneId)
      ) {
        return state;
      }

      switch (state.activeSceneId) {
        case "bakery":
          return {
            ...state,
            bakery: {
              status: "ready",
              selectedPiece: null,
              scaffoldVisible: state.misconception.denominatorSize.scaffoldViewed,
              feedback: null,
            },
          };
        case "hangar":
          return {
            ...state,
            hangar: {
              status: "ready",
              assignments: {},
              lastOutcome: null,
              feedback: null,
            },
          };
        case "potion":
          return {
            ...state,
            potion: {
              status: "ready",
              amounts: {},
              lastOutcome: null,
              reaction: null,
              feedback: null,
            },
          };
        case "boss":
          return {
            ...state,
            boss: {
              status: "ready",
              step: "compare",
              selectedPiece: null,
              eighthPiecesInProof: null,
              spell: EMPTY_SPELL,
              feedback: null,
            },
          };
      }
    }

    case "CONTINUE": {
      if (state.phase !== "scene" || state.activeSceneId === null) {
        return state;
      }
      if (!isSceneComplete(state, state.activeSceneId)) {
        return state;
      }
      if (state.activeSceneId === "boss") {
        return { ...state, phase: "mission", activeSceneId: null };
      }
      return { ...state, phase: "map", activeSceneId: null };
    }

    case "ACCEPT_MISSION":
      return state.phase === "mission" ? { ...state, missionAccepted: true } : state;

    case "VIEW_REPORT":
      return state.phase === "mission" && state.missionAccepted
        ? { ...state, phase: "report" }
        : state;

    case "SET_MUTED":
      return { ...state, settings: { ...state.settings, muted: action.muted } };

    case "SET_REDUCED_MOTION":
      return {
        ...state,
        settings: { ...state.settings, reducedMotion: action.reducedMotion },
      };

    case "RESET_GAME":
      return createInitialGameState(state.settings);
  }
}

export const SHOWCASE_REQUIREMENTS = {
  hangar: HANGAR_REQUIREMENTS,
  potion: POTION_REQUIREMENTS,
} as const;
