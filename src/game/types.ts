import type { Fraction } from "./fractions.js";
import type {
  BossStep,
  SpellAllocation,
} from "./mechanics/boss.js";
import type {
  CrystalId,
  HangarAssignments,
  HangarCompartmentId,
  HangarOutcome,
} from "./mechanics/hangar.js";
import type { IngredientId, PotionAmounts, PotionOutcome } from "./mechanics/potion.js";

export type QuestSceneId = "bakery" | "hangar" | "potion" | "boss";
export type LocationId = "dragon-bakery" | "skyship-hangar" | "potion-laboratory" | "castle";
export type GamePhase = "map" | "scene" | "mission" | "report";
export type SceneStatus = "ready" | "intervention" | "success";

export type FeedbackTone = "neutral" | "discovery" | "success";

export type GameFeedback = {
  tone: FeedbackTone;
  message: string;
  effect?: string;
};

export type EvidenceId =
  | "compared-quarter-and-eighth"
  | "corrected-denominator-misconception"
  | "allocated-one-whole"
  | "constructed-one-whole"
  | "boss-compared-parts"
  | "boss-proved-equivalence"
  | "applied-fractions-in-transfer";

type EvidenceBase = {
  sequence: number;
  sceneId: QuestSceneId;
};

export type EvidenceEvent =
  | (EvidenceBase & {
      kind: "attempt";
      result: string;
      attempt: number;
    })
  | (EvidenceBase & {
      kind: "misconception-observed";
      misconceptionId: "denominator-size-means-piece-size";
    })
  | (EvidenceBase & {
      kind: "scaffold-viewed";
      scaffoldingMode: "remove-notation-and-split-identical-wholes";
    })
  | (EvidenceBase & {
      kind: "demonstrated";
      evidenceId: EvidenceId;
      withScaffold: boolean;
    })
  | (EvidenceBase & {
      kind: "scene-completed";
      attempts: number;
    })
  | (EvidenceBase & {
      kind: "transfer-completed";
      evidenceId: "applied-fractions-in-transfer";
      steps: number;
    });

export type BakeryState = {
  status: SceneStatus;
  selectedPiece: Fraction | null;
  scaffoldVisible: boolean;
  feedback: GameFeedback | null;
};

export type HangarState = {
  status: Exclude<SceneStatus, "intervention">;
  assignments: HangarAssignments;
  lastOutcome: HangarOutcome["kind"] | null;
  feedback: GameFeedback | null;
};

export type PotionState = {
  status: Exclude<SceneStatus, "intervention">;
  amounts: PotionAmounts;
  lastOutcome: PotionOutcome["kind"] | null;
  reaction: PotionOutcome["reaction"] | null;
  feedback: GameFeedback | null;
};

export type BossState = {
  status: SceneStatus;
  step: BossStep;
  selectedPiece: Fraction | null;
  eighthPiecesInProof: number | null;
  spell: SpellAllocation;
  feedback: GameFeedback | null;
};

export type MisconceptionState = {
  denominatorSize: {
    observedCount: number;
    scaffoldViewed: boolean;
    correctedAfterScaffold: boolean;
  };
};

export type GameSettings = {
  muted: boolean;
  reducedMotion: boolean;
};

export type GameState = {
  phase: GamePhase;
  activeSceneId: QuestSceneId | null;
  completedSceneIds: QuestSceneId[];
  restoredLocationIds: LocationId[];
  attemptsByScene: Record<QuestSceneId, number>;
  evidence: EvidenceEvent[];
  misconception: MisconceptionState;
  bakery: BakeryState;
  hangar: HangarState;
  potion: PotionState;
  boss: BossState;
  worldRestored: boolean;
  missionAccepted: boolean;
  settings: GameSettings;
};

export type GameAction =
  | { type: "OPEN_SCENE"; sceneId: QuestSceneId }
  | { type: "BAKERY_CHOOSE_PIECE"; piece: Fraction }
  | {
      type: "HANGAR_ASSIGN_CRYSTAL";
      crystalId: CrystalId;
      compartmentId: HangarCompartmentId;
    }
  | { type: "HANGAR_CHECK" }
  | {
      type: "POTION_SET_AMOUNT";
      ingredientId: IngredientId;
      amount: Fraction;
    }
  | { type: "POTION_BREW" }
  | { type: "BOSS_CHOOSE_PIECE"; piece: Fraction }
  | { type: "BOSS_PROVE_EQUIVALENCE"; eighthPieces: number }
  | { type: "BOSS_SET_SPELL"; fire: Fraction; ice: Fraction; lightning: Fraction }
  | { type: "BOSS_CAST" }
  | { type: "RESET_SCENE" }
  | { type: "CONTINUE" }
  | { type: "ACCEPT_MISSION" }
  | { type: "VIEW_REPORT" }
  | { type: "SET_MUTED"; muted: boolean }
  | { type: "SET_REDUCED_MOTION"; reducedMotion: boolean }
  | { type: "RESET_GAME" };

export type ParentReport = {
  heading: "What we observed";
  observations: string[];
  suggestedNextQuest: {
    title: string;
    reason: string;
  };
  note: string;
};
