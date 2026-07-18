import type { QuestSceneId } from "../game/types.js";

export const PRODUCT_NAME = "Worlds of Whycraft" as const;

export type AdventureId = "dragon-kingdom" | "space-explorers" | "football-academy";
export type ForgeInterest = "dragons-and-magic" | "space-explorers" | "football-academy";
export type LearningSceneId = Exclude<QuestSceneId, "boss">;

export type AdventureCharacter = {
  name: string;
  role: string;
  icon: string;
  portraitClass: string;
};

export type AdventureCast = {
  guide: AdventureCharacter;
  companion: AdventureCharacter & {
    tapReaction: string;
  };
  villain: AdventureCharacter & {
    redeemedName: string;
    openingClaim: string;
    successDialogue: string;
    redemptionKicker: string;
    redemptionCopy: string;
  };
  compareNpc: AdventureCharacter;
};

export type AdventurePalette = {
  className: string;
  ink: string;
  paper: string;
  primary: string;
  primaryDeep: string;
  secondary: string;
  accent: string;
  glow: string;
  sky: string;
  ground: string;
};

export type AdventureArt = {
  assetRoot: string;
  referenceSheet: string;
  forgePreview: string;
  mapBroken: string;
  mapRestored: string;
  victory: string;
  fallbackGradient: string;
};

export type StoryLaw = {
  falseLaw: string;
  falseLawSegments: readonly [string, string, string];
  truth: string;
  victorySummary: string;
};

export type MapLocation = {
  id: QuestSceneId;
  number: "I" | "II" | "III" | "IV";
  title: string;
  subtitle: string;
  icon: string;
  x: string;
  y: string;
};

export type AdventureMapCopy = {
  eyebrow: string;
  ariaLabel: string;
  headings: {
    broken: string;
    restoring: string;
    bossReady: string;
  };
  guideDialogue: {
    broken: string;
    oneRestored: string;
    manyRestored: string;
    bossReady: string;
  };
  locations: readonly [MapLocation, MapLocation, MapLocation, MapLocation];
};

export type SceneFrameCopy = {
  eyebrow: string;
  title: {
    ready: string;
    complete: string;
  };
  prompt: {
    ready: string;
    complete: string;
  };
  resetLabel: string;
  continueLabel: string;
};

export type SceneDialogue = {
  ready: string;
  retry: string;
  success: string;
};

export type SceneSecret = {
  id: string;
  label: string;
  triggerHint: string;
  foundCopy: string;
  icon: string;
};

export type CompareSceneConfig = {
  id: "bakery";
  frame: SceneFrameCopy;
  dialogue: SceneDialogue;
  subjectName: string;
  comparisonWholeName: string;
  pieceLabels: {
    quarter: string;
    eighth: string;
    target: string;
  };
  scaffold: {
    heading: string;
    copy: string;
    ariaLabel: string;
  };
  successReaction: string;
  wrongReaction: string;
  secret: SceneSecret;
};

export type AllocationSystemId = "engines" | "shields" | "navigation";
export type AllocationCrystalId = "half" | "quarter-a" | "quarter-b";

export type AllocationSceneConfig = {
  id: "hangar";
  frame: SceneFrameCopy;
  dialogue: SceneDialogue;
  objectName: string;
  dockKicker: string;
  dockPrompt: string;
  checkLabel: string;
  systems: readonly [
    { id: "engines"; label: string; icon: string },
    { id: "shields"; label: string; icon: string },
    { id: "navigation"; label: string; icon: string },
  ];
  crystalLabels: Record<AllocationCrystalId, string>;
  successReaction: string;
  wrongReaction: string;
  secret: SceneSecret;
};

export type ConstructionIngredientId = "moonwater" | "stardust" | "dragonfruit";

export type ConstructionSceneConfig = {
  id: "potion";
  frame: SceneFrameCopy;
  dialogue: SceneDialogue;
  recipeKicker: string;
  recipeTitle: string;
  vesselName: string;
  brewLabel: string;
  emptyLabel: string;
  ingredients: readonly [
    { id: "moonwater"; name: string; icon: string; pattern: string },
    { id: "stardust"; name: string; icon: string; pattern: string },
    { id: "dragonfruit"; name: string; icon: string; pattern: string },
  ];
  successReaction: string;
  wrongReaction: string;
  secret: SceneSecret;
};

export type BossSceneConfig = {
  id: "boss";
  frame: SceneFrameCopy;
  dialogue: SceneDialogue;
  sealLabels: readonly [
    { kicker: string; instruction: string },
    { kicker: string; instruction: string },
    { kicker: string; instruction: string },
  ];
  allocationLabels: readonly [
    { id: "fire"; label: string; icon: string },
    { id: "ice"; label: string; icon: string },
    { id: "lightning"; label: string; icon: string },
  ];
  proveLabel: string;
  castLabel: string;
  successReaction: string;
};

export type BoundedChoiceOption = {
  id: string;
  label: string;
  icon: string;
  resultCopy: string;
};

export type PlayDesign = {
  boundedChoice: {
    label: string;
    prompt: string;
    ariaLabel: string;
    options: readonly [BoundedChoiceOption, BoundedChoiceOption];
  };
  secrets: {
    collectionLabel: string;
    progressLabel: string;
    completionCopy: string;
  };
  restorationReward: string;
};

export type VictoryCopy = {
  eyebrow: string;
  title: string;
  summary: string;
  equationAriaLabel: string;
  continueLabel: string;
  celebrationAriaLabel: string;
};

export type MissionCopy = {
  eyebrow: string;
  title: string;
  intro: string;
  badgeTitle: string;
  badgeSubtitle: string;
  cardKicker: string;
  cardTitle: string;
  blueprintAriaLabel: string;
  steps: readonly [string, string, string, string];
  legend: readonly [string, string, string];
  printLabel: string;
  acceptLabel: string;
};

export type ParentReportCopy = {
  eyebrow: string;
  title: string;
  caveat: string;
  fragmentNoun: string;
  fragmentSummary: string;
  observedKicker: string;
  observedTitle: string;
  sceneObservations: Record<LearningSceneId | "boss", { title: string; copy: string; icon: string }>;
  snapshotKicker: string;
  firstSceneAttemptsLabel: string;
  hintLabel: string;
  bossProofsLabel: string;
  nextQuestKicker: string;
  nextQuestTitle: string;
  nextQuestCopy: string;
  safetyNote: string;
  footerTitle: string;
  footerSummary: string;
  printLabel: string;
  replayLabel: string;
};

export type AdventureConfig = {
  id: AdventureId;
  forgeInterest: ForgeInterest;
  productName: typeof PRODUCT_NAME;
  title: string;
  shortTitle: string;
  forgeTagline: string;
  worldNoun: string;
  ageRange: readonly [7, 9];
  cast: AdventureCast;
  storyLaw: StoryLaw;
  palette: AdventurePalette;
  art: AdventureArt;
  map: AdventureMapCopy;
  scenes: {
    bakery: CompareSceneConfig;
    hangar: AllocationSceneConfig;
    potion: ConstructionSceneConfig;
    boss: BossSceneConfig;
  };
  playDesign: PlayDesign;
  victory: VictoryCopy;
  mission: MissionCopy;
  report: ParentReportCopy;
};
