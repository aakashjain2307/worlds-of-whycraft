import { z } from "zod";

import {
  compareFractions,
  equalFractions,
  fraction,
  sumFractions,
  type Fraction,
} from "./fractions.js";
import {
  adventurePackSchema,
  type AdventurePack,
  type SceneDefinition,
} from "./schemas.js";

export const RAW_ADVENTURE_FILENAMES = [
  "parent-brief.json",
  "learning-quest-bible.json",
  "world.json",
  "characters.json",
  "scenes.json",
  "dialogue.json",
  "misconceptions.json",
  "asset-prompts.json",
  "playtest-plan.json",
  "validation-report.json",
] as const;

export type RawAdventureFiles = {
  "parent-brief.json": unknown;
  "learning-quest-bible.json": unknown;
  "world.json": unknown;
  "characters.json": unknown;
  "scenes.json": unknown;
  "dialogue.json": unknown;
  "misconceptions.json": unknown;
  "asset-prompts.json": unknown;
  "playtest-plan.json": unknown;
  "validation-report.json": unknown;
};

export type ValidationSeverity = "error" | "warning";

export type ValidationIssue = Readonly<{
  code: string;
  path: string;
  message: string;
  severity: ValidationSeverity;
}>;

export type ContentValidationResult = Readonly<{
  valid: boolean;
  issues: readonly ValidationIssue[];
}>;

export class AdventureValidationError extends Error {
  readonly issues: readonly ValidationIssue[];

  constructor(issues: readonly ValidationIssue[]) {
    super(
      `Adventure pack validation failed with ${issues.filter((issue) => issue.severity === "error").length} error(s).`,
    );
    this.name = "AdventureValidationError";
    this.issues = issues;
  }
}

/** Parse the ten allowlisted pack files and reject all unknown object keys. */
export function loadAdventurePack(rawFiles: RawAdventureFiles): AdventurePack {
  return adventurePackSchema.parse({
    parentBrief: rawFiles["parent-brief.json"],
    learningQuestBible: rawFiles["learning-quest-bible.json"],
    world: rawFiles["world.json"],
    characters: rawFiles["characters.json"],
    scenes: rawFiles["scenes.json"],
    dialogue: rawFiles["dialogue.json"],
    misconceptions: rawFiles["misconceptions.json"],
    assetPrompts: rawFiles["asset-prompts.json"],
    playtestPlan: rawFiles["playtest-plan.json"],
    validationReport: rawFiles["validation-report.json"],
  });
}

function zodIssues(error: z.ZodError): ValidationIssue[] {
  return error.issues.map((issue) => ({
    code: `schema.${issue.code}`,
    path: issue.path.map(String).join(".") || "$",
    message: issue.message,
    severity: "error" as const,
  }));
}

function sentenceCount(value: string): number {
  const sentences = value
    .split(/[.!?]+(?:\s+|$)/)
    .map((part) => part.trim())
    .filter(Boolean);
  return Math.max(1, sentences.length);
}

function greatestOption(options: readonly { id: string; value: Fraction }[]): string[] {
  if (options.length === 0) return [];
  let largestValue = options[0]?.value;
  if (!largestValue) return [];

  for (const option of options.slice(1)) {
    if (compareFractions(option.value, largestValue) > 0) {
      largestValue = option.value;
    }
  }

  return options
    .filter((option) => equalFractions(option.value, largestValue))
    .map((option) => option.id);
}

function quantityAvailable(
  available: readonly { value: Fraction; quantity: number }[],
  required: readonly Fraction[],
): boolean {
  const remaining = available.map((piece) => ({ ...piece }));

  for (const requiredPiece of required) {
    const match = remaining.find(
      (piece) => piece.quantity > 0 && equalFractions(piece.value, requiredPiece),
    );
    if (!match) return false;
    match.quantity -= 1;
  }

  return true;
}

/**
 * Validate semantic invariants that cannot be expressed by any single-file
 * schema: references, unlocks, exact fraction maths and learning contracts.
 */
export function validateAdventurePack(pack: AdventurePack): ContentValidationResult {
  const structural = adventurePackSchema.safeParse(pack);
  if (!structural.success) {
    const issues = Object.freeze(zodIssues(structural.error));
    return Object.freeze({ valid: false, issues });
  }

  const parsed = structural.data;
  const issues: ValidationIssue[] = [];
  const issue = (
    code: string,
    path: string,
    message: string,
    severity: ValidationSeverity = "error",
  ) => issues.push(Object.freeze({ code, path, message, severity }));

  const checkUnique = <T extends { id: string }>(
    items: readonly T[],
    path: string,
  ) => {
    const seen = new Set<string>();
    for (const item of items) {
      if (seen.has(item.id)) {
        issue("reference.duplicate-id", path, `Duplicate ID: ${item.id}.`);
      }
      seen.add(item.id);
    }
  };

  checkUnique(parsed.world.locations, "world.locations");
  checkUnique(parsed.world.progressFragments, "world.progressFragments");
  checkUnique(parsed.characters.characters, "characters.characters");
  checkUnique(parsed.scenes.scenes, "scenes.scenes");
  checkUnique(parsed.dialogue.lines, "dialogue.lines");
  checkUnique(parsed.misconceptions.models, "misconceptions.models");
  checkUnique(parsed.assetPrompts.assets, "assetPrompts.assets");
  checkUnique(parsed.playtestPlan.personas, "playtestPlan.personas");
  checkUnique(parsed.playtestPlan.invariants, "playtestPlan.invariants");
  checkUnique(
    parsed.learningQuestBible.evidenceRequirements,
    "learningQuestBible.evidenceRequirements",
  );

  const locationIds = new Set(parsed.world.locations.map(({ id }) => id));
  const sceneIds = new Set(parsed.scenes.scenes.map(({ id }) => id));
  const characterIds = new Set(parsed.characters.characters.map(({ id }) => id));
  const dialogueIds = new Set(parsed.dialogue.lines.map(({ id }) => id));
  const misconceptionIds = new Set(parsed.misconceptions.models.map(({ id }) => id));
  const assetIds = new Set(parsed.assetPrompts.assets.map(({ id }) => id));
  const evidenceById = new Map(
    parsed.learningQuestBible.evidenceRequirements.map((requirement) => [
      requirement.id,
      requirement,
    ]),
  );
  const personaIds = new Set(parsed.playtestPlan.personas.map(({ id }) => id));

  if (
    parsed.learningQuestBible.targetAgeBand.minimum >
    parsed.learningQuestBible.targetAgeBand.maximum
  ) {
    issue(
      "education.invalid-age-band",
      "learningQuestBible.targetAgeBand",
      "The minimum target age cannot exceed the maximum.",
    );
  }

  if (
    parsed.parentBrief.age < parsed.learningQuestBible.targetAgeBand.minimum ||
    parsed.parentBrief.age > parsed.learningQuestBible.targetAgeBand.maximum
  ) {
    issue(
      "education.age-outside-band",
      "parentBrief.age",
      "The brief age must fall inside the learning quest target age band.",
    );
  }

  if (
    parsed.parentBrief.sessionMinutes !== parsed.learningQuestBible.intendedMinutes
  ) {
    issue(
      "education.duration-mismatch",
      "learningQuestBible.intendedMinutes",
      "The quest duration must match the parent brief.",
    );
  }

  if (parsed.parentBrief.id !== parsed.playtestPlan.adventureId) {
    issue(
      "reference.adventure-id",
      "playtestPlan.adventureId",
      "The playtest plan must identify the parent brief adventure.",
    );
  }
  if (parsed.parentBrief.id !== parsed.validationReport.adventureId) {
    issue(
      "reference.adventure-id",
      "validationReport.adventureId",
      "The validation report must identify the parent brief adventure.",
    );
  }

  if (
    parsed.misconceptions.primaryMisconceptionId !==
      parsed.learningQuestBible.primaryMisconceptionId ||
    !misconceptionIds.has(parsed.learningQuestBible.primaryMisconceptionId)
  ) {
    issue(
      "reference.primary-misconception",
      "learningQuestBible.primaryMisconceptionId",
      "The learning bible and misconception document must share a defined primary misconception.",
    );
  }

  if (
    parsed.world.locationOrder.length !== locationIds.size ||
    new Set(parsed.world.locationOrder).size !== locationIds.size ||
    parsed.world.locationOrder.some((id) => !locationIds.has(id))
  ) {
    issue(
      "reference.location-order",
      "world.locationOrder",
      "Location order must contain every location exactly once.",
    );
  }

  for (const [index, location] of parsed.world.locations.entries()) {
    if (!sceneIds.has(location.sceneId)) {
      issue(
        "reference.location-scene",
        `world.locations.${index}.sceneId`,
        `Unknown scene: ${location.sceneId}.`,
      );
    }
    if (!assetIds.has(location.assetId)) {
      issue(
        "reference.location-asset",
        `world.locations.${index}.assetId`,
        `Unknown asset: ${location.assetId}.`,
      );
    }
    for (const prerequisite of location.unlockAfterSceneIds) {
      if (!sceneIds.has(prerequisite)) {
        issue(
          "reference.unlock-scene",
          `world.locations.${index}.unlockAfterSceneIds`,
          `Unknown unlock scene: ${prerequisite}.`,
        );
      }
      if (prerequisite === location.sceneId) {
        issue(
          "progression.self-lock",
          `world.locations.${index}.unlockAfterSceneIds`,
          "A location cannot require its own scene for unlocking.",
        );
      }
    }
  }

  const sceneOrder = new Map(
    parsed.world.locationOrder.map((locationId, index) => {
      const location = parsed.world.locations.find(({ id }) => id === locationId);
      return [location?.sceneId ?? "", index] as const;
    }),
  );
  for (const location of parsed.world.locations) {
    const ownOrder = sceneOrder.get(location.sceneId) ?? -1;
    for (const requiredScene of location.unlockAfterSceneIds) {
      if ((sceneOrder.get(requiredScene) ?? Number.POSITIVE_INFINITY) >= ownOrder) {
        issue(
          "progression.cyclic-or-forward-lock",
          `world.locations.${location.id}.unlockAfterSceneIds`,
          `Unlock scene ${requiredScene} must occur before ${location.sceneId}.`,
        );
      }
    }
  }

  for (const [index, connection] of parsed.world.connections.entries()) {
    if (!locationIds.has(connection.fromLocationId)) {
      issue(
        "reference.connection-location",
        `world.connections.${index}.fromLocationId`,
        `Unknown location: ${connection.fromLocationId}.`,
      );
    }
    if (!locationIds.has(connection.toLocationId)) {
      issue(
        "reference.connection-location",
        `world.connections.${index}.toLocationId`,
        `Unknown location: ${connection.toLocationId}.`,
      );
    }
  }

  for (const [index, fragment] of parsed.world.progressFragments.entries()) {
    if (!sceneIds.has(fragment.sceneId)) {
      issue(
        "reference.progress-scene",
        `world.progressFragments.${index}.sceneId`,
        `Unknown progress scene: ${fragment.sceneId}.`,
      );
    }
  }

  for (const [index, character] of parsed.characters.characters.entries()) {
    if (!assetIds.has(character.assetId)) {
      issue(
        "reference.character-asset",
        `characters.characters.${index}.assetId`,
        `Unknown character asset: ${character.assetId}.`,
      );
    }
    if (
      character.transformationCharacterId &&
      !characterIds.has(character.transformationCharacterId)
    ) {
      issue(
        "reference.transformation-character",
        `characters.characters.${index}.transformationCharacterId`,
        `Unknown transformed character: ${character.transformationCharacterId}.`,
      );
    }
  }

  for (const [index, line] of parsed.dialogue.lines.entries()) {
    if (!characterIds.has(line.speakerId)) {
      issue(
        "reference.dialogue-speaker",
        `dialogue.lines.${index}.speakerId`,
        `Unknown speaker: ${line.speakerId}.`,
      );
    }
    if (sentenceCount(line.text) > 2) {
      issue(
        "age.dialogue-length",
        `dialogue.lines.${index}.text`,
        "A dialogue bubble may contain no more than two short sentences.",
      );
    }
    if (/\b(stupid|dumb|idiot|failure|mastered|diagnos(?:e|is))\b/i.test(line.text)) {
      issue(
        "safety.dialogue-language",
        `dialogue.lines.${index}.text`,
        "Dialogue contains shaming, diagnostic or unsupported mastery language.",
      );
    }
  }

  for (const [index, model] of parsed.misconceptions.models.entries()) {
    for (const sceneId of model.triggerSceneIds) {
      if (!sceneIds.has(sceneId)) {
        issue(
          "reference.misconception-scene",
          `misconceptions.models.${index}.triggerSceneIds`,
          `Unknown trigger scene: ${sceneId}.`,
        );
      }
    }
    if (!dialogueIds.has(model.intervention.feedbackDialogueId)) {
      issue(
        "reference.misconception-dialogue",
        `misconceptions.models.${index}.intervention.feedbackDialogueId`,
        `Unknown feedback dialogue: ${model.intervention.feedbackDialogueId}.`,
      );
    }
  }

  for (const [index, evidence] of parsed.learningQuestBible.evidenceRequirements.entries()) {
    if (!sceneIds.has(evidence.sourceSceneId)) {
      issue(
        "reference.evidence-scene",
        `learningQuestBible.evidenceRequirements.${index}.sourceSceneId`,
        `Unknown evidence source scene: ${evidence.sourceSceneId}.`,
      );
    }
  }

  if (!sceneIds.has(parsed.learningQuestBible.transferRequirement.sceneId)) {
    issue(
      "reference.transfer-scene",
      "learningQuestBible.transferRequirement.sceneId",
      "The transfer requirement refers to an unknown scene.",
    );
  }
  for (const evidenceId of parsed.learningQuestBible.transferRequirement.requiresEvidenceIds) {
    if (!evidenceById.has(evidenceId)) {
      issue(
        "reference.transfer-evidence",
        "learningQuestBible.transferRequirement.requiresEvidenceIds",
        `Unknown transfer prerequisite: ${evidenceId}.`,
      );
    }
  }

  const checkSceneReferences = (scene: SceneDefinition, index: number) => {
    if (!locationIds.has(scene.locationId)) {
      issue(
        "reference.scene-location",
        `scenes.scenes.${index}.locationId`,
        `Unknown scene location: ${scene.locationId}.`,
      );
    }
    for (const characterId of scene.characterIds) {
      if (!characterIds.has(characterId)) {
        issue(
          "reference.scene-character",
          `scenes.scenes.${index}.characterIds`,
          `Unknown scene character: ${characterId}.`,
        );
      }
    }
    for (const [field, dialogueId] of [
      ["introDialogueId", scene.introDialogueId],
      ["successDialogueId", scene.successDialogueId],
    ] as const) {
      if (!dialogueIds.has(dialogueId)) {
        issue(
          "reference.scene-dialogue",
          `scenes.scenes.${index}.${field}`,
          `Unknown dialogue: ${dialogueId}.`,
        );
      }
    }
    for (const evidenceId of [...scene.evidenceIds, ...scene.requiredPriorEvidenceIds]) {
      if (!evidenceById.has(evidenceId)) {
        issue(
          "reference.scene-evidence",
          `scenes.scenes.${index}.evidenceIds`,
          `Unknown evidence: ${evidenceId}.`,
        );
      }
    }
    for (const evidenceId of scene.evidenceIds) {
      const evidence = evidenceById.get(evidenceId);
      if (evidence && evidence.sourceSceneId !== scene.id) {
        issue(
          "reference.evidence-source",
          `scenes.scenes.${index}.evidenceIds`,
          `Evidence ${evidenceId} belongs to ${evidence.sourceSceneId}, not ${scene.id}.`,
        );
      }
    }
    for (const [branchIndex, branch] of scene.misconceptionBranches.entries()) {
      if (!misconceptionIds.has(branch.misconceptionId)) {
        issue(
          "reference.scene-misconception",
          `scenes.scenes.${index}.misconceptionBranches.${branchIndex}.misconceptionId`,
          `Unknown misconception: ${branch.misconceptionId}.`,
        );
      }
      if (!dialogueIds.has(branch.feedbackDialogueId)) {
        issue(
          "reference.scene-feedback",
          `scenes.scenes.${index}.misconceptionBranches.${branchIndex}.feedbackDialogueId`,
          `Unknown feedback dialogue: ${branch.feedbackDialogueId}.`,
        );
      }
    }
  };

  for (const [index, scene] of parsed.scenes.scenes.entries()) {
    checkSceneReferences(scene, index);

    if (scene.mechanic === "compare-parts") {
      const optionIds = new Set(scene.puzzle.options.map(({ id }) => id));
      const largest = greatestOption(scene.puzzle.options);
      const correctFlags = scene.puzzle.options.filter(({ correct }) => correct);
      if (
        scene.puzzle.options.some(
          (option) =>
            option.wholeId !== scene.puzzle.identicalWholeId ||
            option.value.numerator !== 1 ||
            option.value.denominator !== option.divisionCount,
        )
      ) {
        issue(
          "math.compare-whole",
          `scenes.scenes.${index}.puzzle.options`,
          "Unit-fraction options must use the declared identical whole and matching division counts.",
        );
      }
      if (
        largest.length !== 1 ||
        largest[0] !== scene.puzzle.correctOptionId ||
        correctFlags.length !== 1 ||
        correctFlags[0]?.id !== scene.puzzle.correctOptionId
      ) {
        issue(
          "math.compare-answer",
          `scenes.scenes.${index}.puzzle.correctOptionId`,
          "The comparison must have one unambiguous, correctly flagged largest option.",
        );
      }
      if (
        !optionIds.has(scene.puzzle.misconceptionOptionId) ||
        scene.puzzle.misconceptionOptionId === scene.puzzle.correctOptionId
      ) {
        issue(
          "education.misconception-option",
          `scenes.scenes.${index}.puzzle.misconceptionOptionId`,
          "The misconception option must be a defined incorrect choice.",
        );
      }
    }

    if (scene.mechanic === "allocate-fractions") {
      const allocationTotal = sumFractions(
        scene.puzzle.compartments.map(({ required }) => required),
      );
      if (!equalFractions(allocationTotal, scene.puzzle.total)) {
        issue(
          "math.allocation-total",
          `scenes.scenes.${index}.puzzle.compartments`,
          "Required compartment fractions must sum exactly to the declared total.",
        );
      }
      const requiredPieces = scene.puzzle.compartments.map(({ required }) => required);
      if (!quantityAvailable(scene.puzzle.availablePieces, requiredPieces)) {
        issue(
          "math.allocation-inventory",
          `scenes.scenes.${index}.puzzle.availablePieces`,
          "Available pieces cannot satisfy every exact compartment requirement.",
        );
      }
      for (const compartment of scene.puzzle.compartments) {
        if (
          !dialogueIds.has(compartment.insufficientDialogueId) ||
          !dialogueIds.has(compartment.overloadDialogueId)
        ) {
          issue(
            "reference.allocation-dialogue",
            `scenes.scenes.${index}.puzzle.compartments.${compartment.id}`,
            "Every allocation consequence must reference valid dialogue.",
          );
        }
      }
      if (!dialogueIds.has(scene.puzzle.incorrectTotalDialogueId)) {
        issue(
          "reference.allocation-dialogue",
          `scenes.scenes.${index}.puzzle.incorrectTotalDialogueId`,
          "The incorrect-total consequence must reference valid dialogue.",
        );
      }
    }

    if (scene.mechanic === "construct-whole") {
      const recipeTotal = sumFractions(
        scene.puzzle.ingredients.flatMap((ingredient) =>
          Array.from({ length: ingredient.quantity }, () => ingredient.value),
        ),
      );
      if (!equalFractions(recipeTotal, scene.puzzle.target)) {
        issue(
          "math.recipe-total",
          `scenes.scenes.${index}.puzzle.ingredients`,
          "The complete recipe must sum exactly to its target.",
        );
      }
      for (const dialogueId of scene.puzzle.incorrectReactionDialogueIds) {
        if (!dialogueIds.has(dialogueId)) {
          issue(
            "reference.reaction-dialogue",
            `scenes.scenes.${index}.puzzle.incorrectReactionDialogueIds`,
            `Unknown reaction dialogue: ${dialogueId}.`,
          );
        }
      }
    }

    if (scene.mechanic === "transfer-challenge") {
      const expectedKinds = ["compare", "visual-demonstration", "allocate"];
      if (scene.puzzle.steps.some((step, stepIndex) => step.kind !== expectedKinds[stepIndex])) {
        issue(
          "education.transfer-order",
          `scenes.scenes.${index}.puzzle.steps`,
          "The transfer challenge must order comparison, visual demonstration and allocation.",
        );
      }
      if (!dialogueIds.has(scene.puzzle.claimDialogueId)) {
        issue(
          "reference.boss-claim",
          `scenes.scenes.${index}.puzzle.claimDialogueId`,
          "The boss claim dialogue does not exist.",
        );
      }
      if (!characterIds.has(scene.puzzle.completionCharacterId)) {
        issue(
          "reference.boss-transformation",
          `scenes.scenes.${index}.puzzle.completionCharacterId`,
          "The boss completion character does not exist.",
        );
      }

      for (const [stepIndex, step] of scene.puzzle.steps.entries()) {
        if (step.kind === "compare") {
          const largest = greatestOption(step.options);
          if (
            step.options.some(
              (option) =>
                option.wholeId !== step.identicalWholeId ||
                option.value.numerator !== 1 ||
                option.value.denominator !== option.divisionCount,
            ) ||
            largest.length !== 1 ||
            largest[0] !== step.correctOptionId
          ) {
            issue(
              "math.transfer-comparison",
              `scenes.scenes.${index}.puzzle.steps.${stepIndex}`,
              "The transfer comparison must use identical wholes and one exact largest part.",
            );
          }
        }
        if (step.kind === "visual-demonstration") {
          const source = fraction(step.requiredSourcePieces, step.sourceDivisionCount);
          const target = fraction(step.requiredTargetPieces, step.targetDivisionCount);
          if (!equalFractions(source, target)) {
            issue(
              "math.transfer-visual",
              `scenes.scenes.${index}.puzzle.steps.${stepIndex}`,
              "The visual overlay must demonstrate exactly equivalent covered areas.",
            );
          }
        }
        if (step.kind === "allocate") {
          if (!equalFractions(sumFractions(step.requiredPieces), step.target)) {
            issue(
              "math.transfer-allocation",
              `scenes.scenes.${index}.puzzle.steps.${stepIndex}.requiredPieces`,
              "The restoration pieces must sum exactly to the transfer target.",
            );
          }
          if (!quantityAvailable(step.availablePieces, step.requiredPieces)) {
            issue(
              "math.transfer-inventory",
              `scenes.scenes.${index}.puzzle.steps.${stepIndex}.availablePieces`,
              "The transfer inventory cannot supply the required restoration pieces.",
            );
          }
        }
      }
    }
  }

  const primaryBranches = parsed.scenes.scenes.flatMap((scene) =>
    scene.misconceptionBranches.filter(
      ({ misconceptionId }) =>
        misconceptionId === parsed.learningQuestBible.primaryMisconceptionId,
    ),
  );
  if (
    primaryBranches.length < 2 ||
    !primaryBranches.some(
      ({ scaffoldingMode }) => scaffoldingMode === "remove-notation-and-resplit",
    )
  ) {
    issue(
      "education.primary-intervention",
      "scenes.scenes",
      "The primary denominator misconception must trigger targeted support in the first comparison and transfer scene.",
    );
  }

  const missionTotal = sumFractions(
    parsed.learningQuestBible.realWorldMission.allocations.map(({ value }) => value),
  );
  if (!equalFractions(missionTotal, fraction(1, 1))) {
    issue(
      "math.mission-total",
      "learningQuestBible.realWorldMission.allocations",
      "The real-world shield allocation must make exactly one whole.",
    );
  }

  const assetOrder = new Map(
    parsed.assetPrompts.assets.map(({ id, generationOrder }) => [id, generationOrder]),
  );
  if (!assetIds.has(parsed.assetPrompts.styleReferenceAssetId)) {
    issue(
      "reference.style-asset",
      "assetPrompts.styleReferenceAssetId",
      "The style reference asset does not exist.",
    );
  }
  for (const [index, asset] of parsed.assetPrompts.assets.entries()) {
    for (const referenceId of asset.referenceAssetIds) {
      if (!assetIds.has(referenceId)) {
        issue(
          "reference.asset-dependency",
          `assetPrompts.assets.${index}.referenceAssetIds`,
          `Unknown reference asset: ${referenceId}.`,
        );
      } else if ((assetOrder.get(referenceId) ?? 0) >= asset.generationOrder) {
        issue(
          "reference.asset-order",
          `assetPrompts.assets.${index}.generationOrder`,
          `Reference asset ${referenceId} must be generated first.`,
        );
      }
    }
    if (
      asset.id !== parsed.assetPrompts.styleReferenceAssetId &&
      !asset.referenceAssetIds.includes(parsed.assetPrompts.styleReferenceAssetId)
    ) {
      issue(
        "visual.missing-style-reference",
        `assetPrompts.assets.${index}.referenceAssetIds`,
        "Every dependent raster asset must use the reference sheet.",
      );
    }
    if (!asset.cached) {
      issue(
        "visual.code-fallback-active",
        `assetPrompts.assets.${index}.cached`,
        `${asset.id} currently relies on its code-native fallback.`,
        "warning",
      );
    }
  }

  for (const [personaIndex, persona] of parsed.playtestPlan.personas.entries()) {
    for (const [expectationIndex, expectation] of persona.expectations.entries()) {
      if (!sceneIds.has(expectation.sceneId)) {
        issue(
          "reference.playtest-scene",
          `playtestPlan.personas.${personaIndex}.expectations.${expectationIndex}.sceneId`,
          `Unknown simulated scene: ${expectation.sceneId}.`,
        );
      }
      for (const evidenceId of expectation.requiredEvidenceIds) {
        if (!evidenceById.has(evidenceId)) {
          issue(
            "reference.playtest-evidence",
            `playtestPlan.personas.${personaIndex}.expectations.${expectationIndex}.requiredEvidenceIds`,
            `Unknown simulated evidence: ${evidenceId}.`,
          );
        }
      }
    }
  }

  for (const [index, simulation] of parsed.validationReport.simulations.entries()) {
    if (!personaIds.has(simulation.personaId)) {
      issue(
        "reference.report-persona",
        `validationReport.simulations.${index}.personaId`,
        `Unknown reported persona: ${simulation.personaId}.`,
      );
    }
  }

  if (
    parsed.validationReport.publication.allBlockingChecksPassed &&
    parsed.validationReport.checks.some(({ status }) => status === "failed")
  ) {
    issue(
      "publication.failed-check",
      "validationReport.publication",
      "A pack with failed checks cannot claim that all blocking checks passed.",
    );
  }
  if (
    parsed.validationReport.publication.status === "published" &&
    !parsed.validationReport.publication.allBlockingChecksPassed
  ) {
    issue(
      "publication.unsafe-status",
      "validationReport.publication.status",
      "A published pack must have passed every blocking check.",
    );
  }

  const reportText = [
    ...parsed.learningQuestBible.parentInsight.observationTemplates,
    parsed.learningQuestBible.parentInsight.caution,
  ].join(" ");
  if (/\b(mastered|diagnos(?:e|ed|is)|guaranteed)\b/i.test(reportText)) {
    issue(
      "safety.report-claim",
      "learningQuestBible.parentInsight",
      "Parent insight text must remain observational and avoid mastery or diagnosis claims.",
    );
  }

  const frozenIssues = Object.freeze(issues.map((entry) => Object.freeze(entry)));
  return Object.freeze({
    valid: frozenIssues.every((entry) => entry.severity !== "error"),
    issues: frozenIssues,
  });
}

export function assertValidAdventurePack(pack: AdventurePack): void {
  const result = validateAdventurePack(pack);
  if (!result.valid) throw new AdventureValidationError(result.issues);
}
