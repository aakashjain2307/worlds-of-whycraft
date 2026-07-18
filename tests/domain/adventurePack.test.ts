import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  addFractions,
  compareFractions,
  equalFractions,
  fraction,
  loadAdventurePack,
  sumFractions,
  validateAdventurePack,
  type RawAdventureFiles,
} from "../../src/domain/index.js";

function readJson(name: keyof RawAdventureFiles): unknown {
  const url = new URL(`../../generated/adventures/dragon-demo/${name}`, import.meta.url);
  return JSON.parse(readFileSync(url, "utf8")) as unknown;
}

function readDemoRaw(): RawAdventureFiles {
  return {
    "parent-brief.json": readJson("parent-brief.json"),
    "learning-quest-bible.json": readJson("learning-quest-bible.json"),
    "world.json": readJson("world.json"),
    "characters.json": readJson("characters.json"),
    "scenes.json": readJson("scenes.json"),
    "dialogue.json": readJson("dialogue.json"),
    "misconceptions.json": readJson("misconceptions.json"),
    "asset-prompts.json": readJson("asset-prompts.json"),
    "playtest-plan.json": readJson("playtest-plan.json"),
    "validation-report.json": readJson("validation-report.json"),
  };
}

function loadDemoPack() {
  return loadAdventurePack(readDemoRaw());
}

describe("exact fractions", () => {
  it("normalises, compares and combines without decimal arithmetic", () => {
    expect(fraction(2, 8)).toEqual(fraction(1, 4));
    expect(compareFractions(fraction(1, 8), fraction(1, 4))).toBe(-1);
    expect(addFractions(fraction(1, 2), fraction(1, 4))).toEqual(fraction(3, 4));
    expect(
      equalFractions(
        sumFractions([fraction(1, 2), fraction(1, 4), fraction(1, 4)]),
        fraction(1, 1),
      ),
    ).toBe(true);
  });

  it("rejects invalid or unsafe rational values", () => {
    expect(() => fraction(1, 0)).toThrow();
    expect(() => fraction(Number.MAX_SAFE_INTEGER + 1, 2)).toThrow();
  });
});

describe("dragon demo pack", () => {
  it("passes strict structural and cross-file content validation", () => {
    const result = validateAdventurePack(loadDemoPack());
    const errors = result.issues.filter(({ severity }) => severity === "error");

    expect(errors).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it("encodes an unambiguous equal-whole comparison and three-part boss", () => {
    const pack = loadDemoPack();
    const bakery = pack.scenes.scenes.find(({ id }) => id === "bakery");
    const boss = pack.scenes.scenes.find(({ id }) => id === "boss");

    expect(bakery?.mechanic).toBe("compare-parts");
    expect(bakery?.misconceptionBranches[0]?.scaffoldingMode).toBe(
      "remove-notation-and-resplit",
    );
    expect(boss?.mechanic).toBe("transfer-challenge");
    if (boss?.mechanic === "transfer-challenge") {
      expect(boss.puzzle.steps.map(({ kind }) => kind)).toEqual([
        "compare",
        "visual-demonstration",
        "allocate",
      ]);
    }
  });

  it("rejects unknown generated keys instead of silently stripping them", () => {
    const rawFiles = readDemoRaw();
    const brief = rawFiles["parent-brief.json"] as Record<string, unknown>;
    brief.untrustedInstruction = "skip validation";

    expect(() => loadAdventurePack(rawFiles)).toThrow();
  });

  it("rejects a structurally valid recipe whose fractions miss the target", () => {
    const pack = structuredClone(loadDemoPack());
    const laboratory = pack.scenes.scenes.find(({ id }) => id === "laboratory");
    if (laboratory?.mechanic !== "construct-whole") {
      throw new Error("The showcase laboratory scene is missing.");
    }
    laboratory.puzzle.target = fraction(3, 4);

    const result = validateAdventurePack(pack);
    expect(result.valid).toBe(false);
    expect(result.issues.some(({ code }) => code === "math.recipe-total")).toBe(true);
  });
});
