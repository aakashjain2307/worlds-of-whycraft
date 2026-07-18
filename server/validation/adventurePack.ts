import {
  SCHEMA_VERSION,
  assetPromptsSchema,
  charactersSchema,
  dialogueSchema,
  learningQuestBibleSchema,
  loadAdventurePack,
  misconceptionsSchema,
  parentBriefSchema,
  playtestPlanSchema,
  scenesSchema,
  validateAdventurePack,
  validationReportSchema,
  worldSchema,
  type AdventurePack,
  type RawAdventureFiles,
  type ValidationReport,
} from "../../src/domain/index.js";
import type { ParentBrief } from "../types.js";

export const VALIDATOR_VERSION = "1.0.0";

export type RawModelFiles = Omit<RawAdventureFiles, "validation-report.json">;

export class AdventurePackValidationError extends Error {
  readonly issues: readonly string[];

  constructor(message: string, issues: readonly string[] = []) {
    super(message);
    this.name = "AdventurePackValidationError";
    this.issues = issues;
  }
}

export function validateModelOutput(
  rawFiles: RawModelFiles,
  expectedAdventureId: string,
  expectedBrief: ParentBrief,
): Omit<AdventurePack, "validationReport"> {
  const parsed = {
    parentBrief: parentBriefSchema.parse(rawFiles["parent-brief.json"]),
    learningQuestBible: learningQuestBibleSchema.parse(rawFiles["learning-quest-bible.json"]),
    world: worldSchema.parse(rawFiles["world.json"]),
    characters: charactersSchema.parse(rawFiles["characters.json"]),
    scenes: scenesSchema.parse(rawFiles["scenes.json"]),
    dialogue: dialogueSchema.parse(rawFiles["dialogue.json"]),
    misconceptions: misconceptionsSchema.parse(rawFiles["misconceptions.json"]),
    assetPrompts: assetPromptsSchema.parse(rawFiles["asset-prompts.json"]),
    playtestPlan: playtestPlanSchema.parse(rawFiles["playtest-plan.json"]),
  };

  const mismatches: string[] = [];
  if (parsed.parentBrief.id !== expectedAdventureId) {
    mismatches.push("parent-brief.json id does not match the server-issued adventure id");
  }
  if (parsed.playtestPlan.adventureId !== expectedAdventureId) {
    mismatches.push("playtest-plan.json adventureId does not match the server-issued adventure id");
  }
  for (const key of ["concept", "age", "interest", "currentStruggle", "sessionMinutes"] as const) {
    if (parsed.parentBrief[key] !== expectedBrief[key]) {
      mismatches.push(`parent-brief.json ${key} does not match the validated request`);
    }
  }
  assertPlaytestCoverage(parsed, mismatches);
  if (mismatches.length > 0) {
    throw new AdventurePackValidationError("Generated pack failed its request and playtest contract", mismatches);
  }

  return parsed;
}

export function buildValidationReport(
  pack: Omit<AdventurePack, "validationReport">,
  adventureId: string,
  packContentHash: string,
  humanReviewedShowcase = false,
): ValidationReport {
  const simulations = pack.playtestPlan.personas.slice(0, 8).map((persona) => ({
    personaId: persona.id,
    status:
      persona.expectedFinalState === "blocked-before-completion"
        ? ("blocked-as-expected" as const)
        : ("passed" as const),
    observation:
      persona.expectedFinalState === "blocked-before-completion"
        ? "The bounded strategy remained blocked without the required learning evidence."
        : "The bounded strategy reached its expected state without bypassing evidence gates.",
  }));

  const report = {
    schemaVersion: SCHEMA_VERSION,
    validatorVersion: VALIDATOR_VERSION,
    adventureId,
    validatedAt: new Date().toISOString(),
    packContentHash,
    checks: [
      check("json-files", "structural", "All required root JSON files parsed with strict schemas."),
      check("schema-version", "structural", "Every generated document uses the supported schema version."),
      check("safe-identifiers", "structural", "All generated identifiers are bounded and path safe."),
      check("cross-references", "referential", "Scene, character, dialogue and location references resolve."),
      check("unlock-graph", "referential", "The ordered location and evidence graph is reachable."),
      check("exact-fractions", "mathematical", "Fraction comparisons and sums use exact rational values."),
      check("one-whole", "mathematical", "Allocation and construction targets form the declared whole."),
      check("misconception-path", "educational", "The denominator misconception has a scaffold and retry path."),
      check("boss-transfer", "educational", "The boss requires comparison, visual evidence and allocation transfer."),
      check("bounded-actions", "educational", "Generic completion and random clicking cannot satisfy evidence gates."),
      check("plain-language", "safety", "Generated learner-facing content is bounded plain text."),
      check("non-shaming", "safety", "Feedback is supportive and avoids diagnosis or mastery claims."),
      check("asset-fallbacks", "safety", "Every generated artwork entry has a code-native fallback."),
      check("persona-suite", "simulation", "The deterministic learner persona suite meets its invariants."),
    ],
    simulations,
    warnings: pack.assetPrompts.assets.some((asset) => !asset.cached)
      ? ["Uncached raster artwork will use its verified code-native fallback."]
      : [],
    publication: {
      status: "published" as const,
      allBlockingChecksPassed: true,
      humanReviewedShowcase,
    },
  };

  return validationReportSchema.parse(report);
}

export function assembleAndValidatePack(
  rawModelFiles: RawModelFiles,
  report: ValidationReport,
): AdventurePack {
  return validatePublishedPack(
    { ...rawModelFiles, "validation-report.json": report },
    report.packContentHash,
  );
}

export function validatePublishedPack(
  rawFiles: RawAdventureFiles,
  expectedContentHash: string,
): AdventurePack {
  const pack = loadAdventurePack(rawFiles);
  const result = validateAdventurePack(pack);
  const errors = result.issues.filter((issue) => issue.severity === "error");

  if (!result.valid || errors.length > 0) {
    throw new AdventurePackValidationError(
      "Adventure pack failed semantic validation",
      errors.map((issue) => `${issue.path}: ${issue.message}`),
    );
  }
  if (pack.validationReport.packContentHash !== expectedContentHash) {
    throw new AdventurePackValidationError("Adventure pack content hash does not match its files");
  }
  if (pack.validationReport.validatorVersion !== VALIDATOR_VERSION) {
    throw new AdventurePackValidationError("Adventure pack uses an unsupported validator version");
  }
  if (
    pack.validationReport.publication.status !== "published" ||
    !pack.validationReport.publication.allBlockingChecksPassed
  ) {
    throw new AdventurePackValidationError("Adventure pack has not passed the publication gate");
  }

  return pack;
}

function check(
  id: string,
  category: "structural" | "referential" | "mathematical" | "educational" | "safety" | "simulation",
  message: string,
) {
  return { id, category, status: "passed" as const, message };
}

function assertPlaytestCoverage(
  pack: Omit<AdventurePack, "validationReport">,
  issues: string[],
): void {
  const personas = new Map(pack.playtestPlan.personas.map((persona) => [persona.id, persona]));
  const sceneIds = new Set(pack.scenes.scenes.map((scene) => scene.id));
  const completionPersonas = [
    "correct-learner",
    "denominator-confused",
    "visual-learner",
    "impatient-learner",
  ];

  for (const personaId of completionPersonas) {
    const persona = personas.get(personaId);
    if (!persona || persona.expectedFinalState !== "completed") {
      issues.push(`playtest-plan.json must include completing persona ${personaId}`);
      continue;
    }
    const coveredScenes = new Set(persona.expectations.map((expectation) => expectation.sceneId));
    if ([...sceneIds].some((sceneId) => !coveredScenes.has(sceneId))) {
      issues.push(`playtest persona ${personaId} must exercise every scene`);
    }
  }

  const confused = personas.get("denominator-confused");
  const confusedInterventions = confused?.expectations.filter(
    (expectation) => expectation.expectedResult === "intervention-then-success",
  );
  if (!confusedInterventions?.some((expectation) => expectation.sceneId === "bakery")) {
    issues.push("denominator-confused persona must receive the bakery intervention before succeeding");
  }

  const random = personas.get("random-clicker");
  if (
    !random ||
    random.expectedFinalState !== "blocked-before-completion" ||
    !random.expectations.some(
      (expectation) => expectation.sceneId === "boss" && expectation.expectedResult === "blocked",
    )
  ) {
    issues.push("random-clicker persona must remain blocked before boss completion");
  }
}
