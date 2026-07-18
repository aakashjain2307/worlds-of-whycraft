import type {
  EvidenceEvent,
  EvidenceId,
  GameState,
  ParentReport,
  QuestSceneId,
} from "./types.js";

type NewEvidenceEvent = EvidenceEvent extends infer Event
  ? Event extends EvidenceEvent
    ? Omit<Event, "sequence">
    : never
  : never;

export function appendEvidence(
  ledger: readonly EvidenceEvent[],
  event: NewEvidenceEvent,
): EvidenceEvent[] {
  const nextEvent = { ...event, sequence: ledger.length + 1 } as EvidenceEvent;
  return [...ledger, nextEvent];
}

export function hasEvidence(ledger: readonly EvidenceEvent[], evidenceId: EvidenceId): boolean {
  return ledger.some(
    (event) =>
      (event.kind === "demonstrated" || event.kind === "transfer-completed") &&
      event.evidenceId === evidenceId,
  );
}

export function addDemonstrationOnce(
  ledger: readonly EvidenceEvent[],
  sceneId: QuestSceneId,
  evidenceId: EvidenceId,
  withScaffold: boolean,
): EvidenceEvent[] {
  if (hasEvidence(ledger, evidenceId)) {
    return [...ledger];
  }

  return appendEvidence(ledger, {
    kind: "demonstrated",
    sceneId,
    evidenceId,
    withScaffold,
  });
}

export function deriveParentReport(state: GameState): ParentReport {
  const observations: string[] = [];
  const sawMisconception = state.evidence.some(
    (event) => event.kind === "misconception-observed",
  );
  const corrected = hasEvidence(state.evidence, "corrected-denominator-misconception");

  if (sawMisconception && corrected) {
    observations.push(
      "Initially selected one eighth as the larger piece, then selected one quarter after comparing identical wholes without notation.",
    );
  } else if (hasEvidence(state.evidence, "compared-quarter-and-eighth")) {
    observations.push(
      "Compared one quarter and one eighth visually and selected the larger individual piece.",
    );
  } else if (sawMisconception) {
    observations.push(
      "This session included a choice consistent with comparing denominator numbers instead of piece sizes.",
    );
  }

  if (hasEvidence(state.evidence, "allocated-one-whole")) {
    observations.push(
      "Demonstrated an allocation of one half and two quarters across the skyship's three systems.",
    );
  }

  if (hasEvidence(state.evidence, "constructed-one-whole")) {
    observations.push(
      "Constructed one complete potion using one half and two quarters.",
    );
  }

  if (hasEvidence(state.evidence, "boss-proved-equivalence")) {
    observations.push(
      "Showed visually that two eighths cover the same area as one quarter.",
    );
  }

  if (hasEvidence(state.evidence, "applied-fractions-in-transfer")) {
    observations.push(
      "Applied the fraction idea in a different context during the restoration challenge.",
    );
  }

  if (observations.length === 0) {
    observations.push("The session has not yet produced enough puzzle evidence for a learning observation.");
  }

  const completedTransfer = hasEvidence(state.evidence, "applied-fractions-in-transfer");

  return {
    heading: "What we observed",
    observations,
    suggestedNextQuest: completedTransfer
      ? {
          title: "Equivalent fractions",
          reason: "A next adventure could connect one quarter with two eighths in new visual forms.",
        }
      : {
          title: "Compare equal wholes again",
          reason: "Another short visual comparison may provide more evidence before introducing a new idea.",
        },
    note: "These notes describe observed choices in this session only; they do not establish mastery of the topic.",
  };
}
