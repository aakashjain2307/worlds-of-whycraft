import { DRAGON_KINGDOM } from "./dragonKingdom.js";
import { FOOTBALL_ACADEMY } from "./footballAcademy.js";
import { SPACE_EXPLORERS } from "./spaceExplorers.js";
import type { AdventureConfig, AdventureId, ForgeInterest } from "./types.js";

export const DEFAULT_ADVENTURE_ID: AdventureId = "dragon-kingdom";

export const ADVENTURE_ORDER = [
  "dragon-kingdom",
  "space-explorers",
  "football-academy",
] as const satisfies readonly AdventureId[];

export const ADVENTURES_BY_ID = {
  "dragon-kingdom": DRAGON_KINGDOM,
  "space-explorers": SPACE_EXPLORERS,
  "football-academy": FOOTBALL_ACADEMY,
} as const satisfies Record<AdventureId, AdventureConfig>;

export const ADVENTURES = ADVENTURE_ORDER.map((id) => ADVENTURES_BY_ID[id]);

export const ADVENTURE_ID_BY_INTEREST = {
  "dragons-and-magic": "dragon-kingdom",
  "space-explorers": "space-explorers",
  "football-academy": "football-academy",
} as const satisfies Record<ForgeInterest, AdventureId>;

export function getAdventure(id: AdventureId): AdventureConfig {
  return ADVENTURES_BY_ID[id];
}

export function getAdventureByInterest(interest: ForgeInterest): AdventureConfig {
  return getAdventure(ADVENTURE_ID_BY_INTEREST[interest]);
}
