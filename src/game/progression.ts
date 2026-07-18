import { hasEvidence } from "./evidence.js";
import type { GameState, LocationId, QuestSceneId } from "./types.js";

export const SCENE_LOCATION: Readonly<Record<QuestSceneId, LocationId>> = {
  bakery: "dragon-bakery",
  hangar: "skyship-hangar",
  potion: "potion-laboratory",
  boss: "castle",
};

export function isSceneComplete(state: GameState, sceneId: QuestSceneId): boolean {
  return state.completedSceneIds.includes(sceneId);
}

export function canOpenScene(state: GameState, sceneId: QuestSceneId): boolean {
  if (state.phase !== "map" || isSceneComplete(state, sceneId)) {
    return false;
  }

  switch (sceneId) {
    case "bakery":
      return true;
    case "hangar":
      return (
        isSceneComplete(state, "bakery") &&
        hasEvidence(state.evidence, "compared-quarter-and-eighth")
      );
    case "potion":
      return (
        isSceneComplete(state, "hangar") &&
        hasEvidence(state.evidence, "allocated-one-whole")
      );
    case "boss":
      return (
        isSceneComplete(state, "bakery") &&
        isSceneComplete(state, "hangar") &&
        isSceneComplete(state, "potion") &&
        hasEvidence(state.evidence, "compared-quarter-and-eighth") &&
        hasEvidence(state.evidence, "allocated-one-whole") &&
        hasEvidence(state.evidence, "constructed-one-whole")
      );
  }
}

export function getNextUnlockedScene(state: GameState): QuestSceneId | null {
  const order: readonly QuestSceneId[] = ["bakery", "hangar", "potion", "boss"];
  return order.find((sceneId) => canOpenScene(state, sceneId)) ?? null;
}
