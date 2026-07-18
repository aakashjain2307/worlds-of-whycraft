import { z } from "zod";

import { fractionSchema } from "./fractions.js";

export const SCHEMA_VERSION = "1.0.0" as const;

export const idSchema = z
  .string()
  .min(2)
  .max(64)
  .regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/, "Use a path-safe kebab-case ID.");

const plainText = (maximum: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(maximum)
    .refine(
      (value) => !/[<>]|javascript:|data:/i.test(value),
      "Markup, scripts and data URLs are not allowed in generated text.",
    );

const shortTextSchema = plainText(120);
const sentenceSchema = plainText(220);
const descriptionSchema = plainText(500);
const relativeFileSchema = z
  .string()
  .min(1)
  .max(160)
  .regex(/^[a-z0-9][a-z0-9/_-]*\.(?:png|webp)$/)
  .refine((value) => !value.includes("..") && !value.startsWith("/"), {
    message: "Asset files must be safe relative image paths.",
  });

const schemaVersionSchema = z.literal(SCHEMA_VERSION);

export const parentBriefSchema = z.strictObject({
  schemaVersion: schemaVersionSchema,
  id: idSchema,
  concept: z.literal("comparing-fractions"),
  age: z.number().int().min(8).max(10),
  interest: z.enum(["dragons-and-magic", "space-explorers", "football-academy"]),
  currentStruggle: plainText(280),
  sessionMinutes: z.number().int().min(5).max(15),
});

const evidenceRequirementSchema = z.strictObject({
  id: idSchema,
  description: sentenceSchema,
  sourceSceneId: idSchema,
  required: z.boolean(),
});

const missionAllocationSchema = z.strictObject({
  label: shortTextSchema,
  value: fractionSchema,
  visualPattern: z.enum(["flames", "snowflakes", "lightning"]),
});

export const learningQuestBibleSchema = z.strictObject({
  schemaVersion: schemaVersionSchema,
  id: idSchema,
  title: shortTextSchema,
  targetAgeBand: z.strictObject({
    minimum: z.number().int().min(7).max(10),
    maximum: z.number().int().min(8).max(11),
  }),
  intendedMinutes: z.number().int().min(5).max(15),
  measurableObjectives: z.array(
    z.strictObject({
      id: idSchema,
      statement: sentenceSchema,
      successEvidence: sentenceSchema,
    }),
  ).min(3).max(5),
  prerequisites: z.array(sentenceSchema).min(1).max(5),
  primaryMisconceptionId: idSchema,
  brokenWorldLaw: sentenceSchema,
  correctWorldLaw: sentenceSchema,
  identicalWholesPrinciple: sentenceSchema,
  evidenceRequirements: z.array(evidenceRequirementSchema).min(4).max(10),
  transferRequirement: z.strictObject({
    sceneId: idSchema,
    description: sentenceSchema,
    requiresEvidenceIds: z.array(idSchema).min(3).max(8),
  }),
  locationPurposes: z.array(
    z.strictObject({
      locationId: idSchema,
      learningPurpose: sentenceSchema,
    }),
  ).length(4),
  bossLink: sentenceSchema,
  realWorldMission: z.strictObject({
    id: idSchema,
    title: shortTextSchema,
    invitation: sentenceSchema,
    instructions: z.array(sentenceSchema).min(2).max(4),
    allocations: z.array(missionAllocationSchema).length(3),
    acceptanceLabel: shortTextSchema,
    requiresImageVerification: z.literal(false),
  }),
  parentInsight: z.strictObject({
    observationTemplates: z.array(sentenceSchema).min(4).max(8),
    suggestedNextQuest: shortTextSchema,
    caution: sentenceSchema,
  }),
});

const hexColourSchema = z.string().regex(/^#[0-9A-F]{6}$/i);

const worldPresentationSchema = z.strictObject({
  mood: shortTextSchema,
  skyColour: hexColourSchema,
  accentColour: hexColourSchema,
  cues: z.array(shortTextSchema).min(2).max(8),
});

const locationSchema = z.strictObject({
  id: idSchema,
  title: shortTextSchema,
  kind: z.enum(["bakery", "hangar", "laboratory", "castle"]),
  sceneId: idSchema,
  description: sentenceSchema,
  mapPosition: z.strictObject({
    x: z.number().int().min(0).max(100),
    y: z.number().int().min(0).max(100),
  }),
  assetId: idSchema,
  icon: z.enum(["cake", "skyship", "potion", "castle"]),
  unlockAfterSceneIds: z.array(idSchema).max(3),
  brokenCues: z.array(shortTextSchema).min(2).max(6),
  restoredCues: z.array(shortTextSchema).min(2).max(6),
});

export const worldSchema = z.strictObject({
  schemaVersion: schemaVersionSchema,
  id: idSchema,
  title: shortTextSchema,
  premise: descriptionSchema,
  locationOrder: z.array(idSchema).length(4),
  locations: z.array(locationSchema).length(4),
  connections: z.array(
    z.strictObject({
      fromLocationId: idSchema,
      toLocationId: idSchema,
      pathLabel: shortTextSchema,
    }),
  ).min(3).max(6),
  brokenPresentation: worldPresentationSchema,
  restoredPresentation: worldPresentationSchema,
  progressFragments: z.array(
    z.strictObject({
      id: idSchema,
      sceneId: idSchema,
      label: shortTextSchema,
    }),
  ).length(3),
  finalTransformationEffects: z.array(shortTextSchema).min(4).max(8),
});

const characterSchema = z.strictObject({
  id: idSchema,
  name: shortTextSchema,
  role: shortTextSchema,
  description: sentenceSchema,
  personality: z.array(shortTextSchema).min(2).max(5),
  appearance: descriptionSchema,
  signatureProp: shortTextSchema,
  assetId: idSchema,
  dialogueVoice: sentenceSchema,
  transformationCharacterId: idSchema.optional(),
});

export const charactersSchema = z.strictObject({
  schemaVersion: schemaVersionSchema,
  characters: z.array(characterSchema).min(5).max(8),
});

const retrySchema = z.strictObject({
  immediate: z.literal(true),
  resetScope: z.enum(["selection", "allocation", "current-step"]),
  attemptsLimit: z.null(),
});

const interactionSchema = z.strictObject({
  supportsDrag: z.literal(true),
  supportsTap: z.literal(true),
  supportsKeyboard: z.literal(true),
  minimumTargetPixels: z.number().int().min(48).max(160),
});

const misconceptionBranchSchema = z.strictObject({
  id: idSchema,
  misconceptionId: idSchema,
  trigger: z.enum([
    "selected-smaller-unit-fraction",
    "incorrect-compartment-allocation",
    "incorrect-whole-total",
    "boss-comparison-error",
  ]),
  signal: sentenceSchema,
  scaffoldingMode: z.enum([
    "remove-notation-and-resplit",
    "proportional-fill-preview",
    "one-whole-fill-guide",
    "same-whole-overlay",
  ]),
  feedbackDialogueId: idSchema,
  retry: retrySchema,
});

const sceneBaseShape = {
  id: idSchema,
  title: shortTextSchema,
  locationId: idSchema,
  characterIds: z.array(idSchema).min(1).max(5),
  introDialogueId: idSchema,
  successDialogueId: idSchema,
  objective: sentenceSchema,
  instructions: sentenceSchema,
  physicalAction: sentenceSchema,
  whyUnderstandingIsRequired: sentenceSchema,
  successCondition: sentenceSchema,
  evidenceIds: z.array(idSchema).min(1).max(5),
  requiredPriorEvidenceIds: z.array(idSchema).max(8),
  successEffects: z.array(shortTextSchema).min(2).max(8),
  misconceptionBranches: z.array(misconceptionBranchSchema).max(4),
  retry: retrySchema,
  interaction: interactionSchema,
};

const fractionOptionSchema = z.strictObject({
  id: idSchema,
  label: shortTextSchema,
  value: fractionSchema,
  wholeId: idSchema,
  divisionCount: z.number().int().min(2).max(16),
  correct: z.boolean(),
});

export const comparePartsSceneSchema = z.strictObject({
  ...sceneBaseShape,
  mechanic: z.literal("compare-parts"),
  puzzle: z.strictObject({
    prompt: z.literal("select-larger-piece"),
    identicalWholeId: idSchema,
    visual: z.enum(["circle", "bar"]),
    options: z.array(fractionOptionSchema).min(2).max(4),
    correctOptionId: idSchema,
    misconceptionOptionId: idSchema,
  }),
});

const allocationCompartmentSchema = z.strictObject({
  id: idSchema,
  label: shortTextSchema,
  required: fractionSchema,
  insufficientDialogueId: idSchema,
  overloadDialogueId: idSchema,
});

const availablePieceSchema = z.strictObject({
  id: idSchema,
  label: shortTextSchema,
  value: fractionSchema,
  quantity: z.number().int().min(1).max(8),
});

export const allocateFractionsSceneSchema = z.strictObject({
  ...sceneBaseShape,
  mechanic: z.literal("allocate-fractions"),
  puzzle: z.strictObject({
    total: fractionSchema,
    compartments: z.array(allocationCompartmentSchema).min(2).max(5),
    availablePieces: z.array(availablePieceSchema).min(2).max(8),
    activateLabel: shortTextSchema,
    incorrectTotalDialogueId: idSchema,
  }),
});

const ingredientSchema = z.strictObject({
  id: idSchema,
  label: shortTextSchema,
  value: fractionSchema,
  quantity: z.number().int().min(1).max(8),
  pattern: z.enum(["waves", "stars", "scales"]),
});

export const constructWholeSceneSchema = z.strictObject({
  ...sceneBaseShape,
  mechanic: z.literal("construct-whole"),
  puzzle: z.strictObject({
    target: fractionSchema,
    vesselId: idSchema,
    ingredients: z.array(ingredientSchema).min(3).max(6),
    completeLabel: shortTextSchema,
    incorrectReactionDialogueIds: z.array(idSchema).min(3).max(5),
  }),
});

const transferCompareStepSchema = z.strictObject({
  id: idSchema,
  kind: z.literal("compare"),
  prompt: sentenceSchema,
  identicalWholeId: idSchema,
  options: z.array(fractionOptionSchema).length(2),
  correctOptionId: idSchema,
});

const transferVisualStepSchema = z.strictObject({
  id: idSchema,
  kind: z.literal("visual-demonstration"),
  prompt: sentenceSchema,
  sourceDivisionCount: z.number().int().min(2).max(16),
  targetDivisionCount: z.number().int().min(2).max(16),
  requiredSourcePieces: z.number().int().min(1).max(8),
  requiredTargetPieces: z.number().int().min(1).max(8),
  successStatement: sentenceSchema,
});

const transferAllocateStepSchema = z.strictObject({
  id: idSchema,
  kind: z.literal("allocate"),
  prompt: sentenceSchema,
  target: fractionSchema,
  requiredPieces: z.array(fractionSchema).min(2).max(8),
  availablePieces: z.array(availablePieceSchema).min(2).max(8),
});

const transferStepSchema = z.discriminatedUnion("kind", [
  transferCompareStepSchema,
  transferVisualStepSchema,
  transferAllocateStepSchema,
]);

export const transferChallengeSceneSchema = z.strictObject({
  ...sceneBaseShape,
  mechanic: z.literal("transfer-challenge"),
  puzzle: z.strictObject({
    claimDialogueId: idSchema,
    steps: z.array(transferStepSchema).length(3),
    completionCharacterId: idSchema,
  }),
});

export const sceneDefinitionSchema = z.discriminatedUnion("mechanic", [
  comparePartsSceneSchema,
  allocateFractionsSceneSchema,
  constructWholeSceneSchema,
  transferChallengeSceneSchema,
]);

export const scenesSchema = z.strictObject({
  schemaVersion: schemaVersionSchema,
  scenes: z.array(sceneDefinitionSchema).length(4),
});

const dialogueLineSchema = z.strictObject({
  id: idSchema,
  speakerId: idSchema,
  text: sentenceSchema,
  emotion: z.enum([
    "warm",
    "worried",
    "encouraging",
    "curious",
    "delighted",
    "boastful",
    "surprised",
    "sheepish",
  ]),
  context: z.enum(["intro", "instruction", "feedback", "success", "story"]),
});

export const dialogueSchema = z.strictObject({
  schemaVersion: schemaVersionSchema,
  lines: z.array(dialogueLineSchema).min(12).max(80),
});

const misconceptionModelSchema = z.strictObject({
  id: idSchema,
  label: shortTextSchema,
  incorrectRule: sentenceSchema,
  correctRule: sentenceSchema,
  observableSignals: z.array(sentenceSchema).min(2).max(6),
  triggerSceneIds: z.array(idSchema).min(1).max(4),
  intervention: z.strictObject({
    name: shortTextSchema,
    mode: z.enum([
      "remove-notation-and-resplit",
      "proportional-fill-preview",
      "one-whole-fill-guide",
      "same-whole-overlay",
    ]),
    steps: z.array(sentenceSchema).min(2).max(5),
    feedbackDialogueId: idSchema,
    immediateRetry: z.literal(true),
    nonShamingRationale: sentenceSchema,
  }),
});

export const misconceptionsSchema = z.strictObject({
  schemaVersion: schemaVersionSchema,
  primaryMisconceptionId: idSchema,
  models: z.array(misconceptionModelSchema).min(1).max(6),
});

const assetPromptSchema = z.strictObject({
  id: idSchema,
  usage: z.enum(["reference-sheet", "background", "portrait", "victory"]),
  file: relativeFileSchema,
  alt: sentenceSchema,
  prompt: plainText(2200),
  referenceAssetIds: z.array(idSchema).max(3),
  background: z.enum(["transparent", "environment"]),
  aspectRatio: z.string().regex(/^\d{1,2}:\d{1,2}$/),
  generationOrder: z.number().int().min(1).max(30),
  required: z.boolean(),
  cached: z.boolean(),
  fallback: z.strictObject({
    kind: z.literal("code-native"),
    id: idSchema,
  }),
});

export const assetPromptsSchema = z.strictObject({
  schemaVersion: schemaVersionSchema,
  styleReferenceAssetId: idSchema,
  providerPreference: z.literal("openai-imagegen"),
  assets: z.array(assetPromptSchema).min(11).max(20),
});

const simulationExpectationSchema = z.strictObject({
  sceneId: idSchema,
  expectedResult: z.enum([
    "success",
    "intervention-then-success",
    "blocked",
    "scaffold-then-success",
  ]),
  requiredEvidenceIds: z.array(idSchema).max(8),
});

const playtestPersonaSchema = z.strictObject({
  id: idSchema,
  name: shortTextSchema,
  startingAssumptions: z.array(sentenceSchema).min(1).max(5),
  actionStrategy: z.array(sentenceSchema).min(1).max(8),
  expectations: z.array(simulationExpectationSchema).min(1).max(4),
  expectedFinalState: z.enum(["completed", "blocked-before-completion"]),
});

export const playtestPlanSchema = z.strictObject({
  schemaVersion: schemaVersionSchema,
  adventureId: idSchema,
  deterministicSeed: z.number().int().nonnegative(),
  personas: z.array(playtestPersonaSchema).min(5).max(8),
  invariants: z.array(
    z.strictObject({
      id: idSchema,
      statement: sentenceSchema,
      blocking: z.boolean(),
    }),
  ).min(5).max(16),
  randomActionRuns: z.number().int().min(20).max(1000),
  maximumRandomCompletionRate: z.number().min(0).max(0.1),
});

const validationCheckSchema = z.strictObject({
  id: idSchema,
  category: z.enum([
    "structural",
    "referential",
    "mathematical",
    "educational",
    "safety",
    "simulation",
  ]),
  status: z.enum(["passed", "warning", "failed"]),
  message: sentenceSchema,
});

export const validationReportSchema = z.strictObject({
  schemaVersion: schemaVersionSchema,
  validatorVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
  adventureId: idSchema,
  validatedAt: z.string().datetime({ offset: true }),
  packContentHash: z.string().regex(/^sha256:[a-f0-9]{64}$/),
  checks: z.array(validationCheckSchema).min(10).max(40),
  simulations: z.array(
    z.strictObject({
      personaId: idSchema,
      status: z.enum(["passed", "blocked-as-expected"]),
      observation: sentenceSchema,
    }),
  ).min(5).max(8),
  warnings: z.array(sentenceSchema).max(10),
  publication: z.strictObject({
    status: z.enum(["validated", "published", "rejected"]),
    allBlockingChecksPassed: z.boolean(),
    humanReviewedShowcase: z.boolean(),
  }),
});

export const adventurePackSchema = z.strictObject({
  parentBrief: parentBriefSchema,
  learningQuestBible: learningQuestBibleSchema,
  world: worldSchema,
  characters: charactersSchema,
  scenes: scenesSchema,
  dialogue: dialogueSchema,
  misconceptions: misconceptionsSchema,
  assetPrompts: assetPromptsSchema,
  playtestPlan: playtestPlanSchema,
  validationReport: validationReportSchema,
});

export type ParentBrief = z.infer<typeof parentBriefSchema>;
export type LearningQuestBible = z.infer<typeof learningQuestBibleSchema>;
export type WorldDefinition = z.infer<typeof worldSchema>;
export type CharacterDefinition = z.infer<typeof characterSchema>;
export type CharactersDocument = z.infer<typeof charactersSchema>;
export type MisconceptionBranch = z.infer<typeof misconceptionBranchSchema>;
export type ComparePartsScene = z.infer<typeof comparePartsSceneSchema>;
export type AllocateFractionsScene = z.infer<typeof allocateFractionsSceneSchema>;
export type ConstructWholeScene = z.infer<typeof constructWholeSceneSchema>;
export type TransferChallengeScene = z.infer<typeof transferChallengeSceneSchema>;
export type SceneDefinition = z.infer<typeof sceneDefinitionSchema>;
export type ScenesDocument = z.infer<typeof scenesSchema>;
export type DialogueDocument = z.infer<typeof dialogueSchema>;
export type MisconceptionsDocument = z.infer<typeof misconceptionsSchema>;
export type AssetPromptsDocument = z.infer<typeof assetPromptsSchema>;
export type PlaytestPlan = z.infer<typeof playtestPlanSchema>;
export type ValidationReport = z.infer<typeof validationReportSchema>;
export type AdventurePack = z.infer<typeof adventurePackSchema>;
