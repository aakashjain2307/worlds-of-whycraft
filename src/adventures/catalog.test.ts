import { describe, expect, it } from "vitest";

import {
  ADVENTURES,
  ADVENTURE_ORDER,
  PRODUCT_NAME,
  getAdventure,
  getAdventureByInterest,
  getMapDialogue,
  getMapHeading,
  getSceneSecret,
} from "./index.js";

describe("multi-adventure catalog", () => {
  it("provides the three branded, selectable adventures", () => {
    expect(ADVENTURE_ORDER).toEqual([
      "dragon-kingdom",
      "space-explorers",
      "football-academy",
    ]);
    expect(ADVENTURES.map((adventure) => adventure.productName)).toEqual([
      PRODUCT_NAME,
      PRODUCT_NAME,
      PRODUCT_NAME,
    ]);
    expect(getAdventureByInterest("dragons-and-magic").id).toBe("dragon-kingdom");
    expect(getAdventureByInterest("space-explorers").title).toBe("The Moonbase That Lost Its Orbit");
    expect(getAdventureByInterest("football-academy").title).toBe("The Fraction Cup Final");
  });

  it("keeps each narrative on the exact tested fraction-mechanic contract", () => {
    for (const adventure of ADVENTURES) {
      expect(adventure.map.locations.map((location) => location.id)).toEqual([
        "bakery",
        "hangar",
        "potion",
        "boss",
      ]);
      expect(Object.keys(adventure.scenes)).toEqual(["bakery", "hangar", "potion", "boss"]);
      expect(adventure.scenes.hangar.systems.map((system) => system.id)).toEqual([
        "engines",
        "shields",
        "navigation",
      ]);
      expect(adventure.scenes.potion.ingredients.map((ingredient) => ingredient.id)).toEqual([
        "moonwater",
        "stardust",
        "dragonfruit",
      ]);
      expect(adventure.scenes.boss.allocationLabels.map((allocation) => allocation.id)).toEqual([
        "fire",
        "ice",
        "lightning",
      ]);
      expect(adventure.victory.equationAriaLabel).toMatch(/one half plus one quarter plus one quarter equals one whole/i);
    }
  });

  it("keeps agency bounded and optional discovery harmless", () => {
    for (const adventure of ADVENTURES) {
      expect(adventure.playDesign.boundedChoice.options).toHaveLength(2);
      const secrets = [
        getSceneSecret(adventure, "bakery"),
        getSceneSecret(adventure, "hangar"),
        getSceneSecret(adventure, "potion"),
      ];
      expect(secrets.every(Boolean)).toBe(true);
      expect(new Set(secrets.map((secret) => secret?.id))).toHaveLength(3);
      expect(getSceneSecret(adventure, "boss")).toBeNull();
    }
  });

  it("derives map copy without leaking theme-specific wording", () => {
    const space = getAdventure("space-explorers");
    expect(getMapHeading(space, 0)).toBe("A scrambled signal has split the space lane.");
    expect(getMapHeading(space, 2)).toBe("The stars are linking up again.");
    expect(getMapHeading(space, 3)).toBe("The observatory is in range.");
    expect(getMapDialogue(space, 1)).toMatch(/^One star beacon/);
    expect(getMapDialogue(space, 2)).toMatch(/^2 star beacons/);
  });

  it("provides generated-art URLs with a code-native fallback for every world", () => {
    for (const adventure of ADVENTURES) {
      expect(adventure.art.referenceSheet).toMatch(/^\/generated\//);
      expect(adventure.art.mapBroken).toMatch(/world-map-broken\.png$/);
      expect(adventure.art.mapRestored).toMatch(/world-map-restored\.png$/);
      expect(adventure.art.victory).toMatch(/restored-world-victory\.png$/);
      expect(adventure.art.fallbackGradient).toContain("gradient");
    }
  });
});
