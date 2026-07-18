import type { QuestSceneId } from "../game/types.js";
import type { WorldArtworkArt } from "../components/StoryUI.js";
import type { AdventureConfig, ForgeInterest } from "./types.js";

export function getMapHeading(adventure: AdventureConfig, restoredCount: number): string {
  if (restoredCount <= 0) return adventure.map.headings.broken;
  if (restoredCount < 3) return adventure.map.headings.restoring;
  return adventure.map.headings.bossReady;
}

export function getMapDialogue(adventure: AdventureConfig, restoredCount: number): string {
  if (restoredCount <= 0) return adventure.map.guideDialogue.broken;
  if (restoredCount === 1) return adventure.map.guideDialogue.oneRestored;
  if (restoredCount < 3) {
    return adventure.map.guideDialogue.manyRestored.replace("{count}", String(restoredCount));
  }
  return adventure.map.guideDialogue.bossReady;
}

export function getSceneSecret(adventure: AdventureConfig, sceneId: QuestSceneId) {
  if (sceneId === "boss") return null;
  return adventure.scenes[sceneId].secret;
}

export function isForgeInterest(value: string): value is ForgeInterest {
  return value === "dragons-and-magic" || value === "space-explorers" || value === "football-academy";
}

export function getWorldArtworkArt(adventure: AdventureConfig): WorldArtworkArt {
  const icons = adventure.map.locations.map((location) => location.icon) as unknown as WorldArtworkArt["landmarkIcons"];
  const mascot = adventure.id === "dragon-kingdom" ? "•ᴥ•" : adventure.id === "space-explorers" ? "◉" : "⬡";
  return {
    kind: adventure.id,
    brokenSrc: adventure.art.mapBroken,
    restoredSrc: adventure.art.mapRestored,
    victorySrc: adventure.art.victory,
    brokenLabel: adventure.map.eyebrow,
    restoredLabel: `The restored ${adventure.shortTitle}`,
    fallbackGradient: adventure.art.fallbackGradient,
    landmarkIcons: icons,
    mascot,
  };
}
