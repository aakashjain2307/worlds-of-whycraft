import { describe, expect, it } from "vitest";
import { parentBriefSchema } from "./parentBrief.js";

const showcaseBrief = {
  concept: "comparing-fractions",
  age: 8,
  interest: "dragons-and-magic",
  currentStruggle: "Thinks 1/8 is larger than 1/4 because 8 is larger than 4",
  sessionMinutes: 7,
} as const;

describe("parentBriefSchema", () => {
  it("accepts the bounded showcase brief", () => {
    expect(parentBriefSchema.parse(showcaseBrief)).toEqual(showcaseBrief);
  });

  it("rejects extra identity fields and markup", () => {
    expect(
      parentBriefSchema.safeParse({ ...showcaseBrief, childName: "Ada" }).success,
    ).toBe(false);
    expect(
      parentBriefSchema.safeParse({ ...showcaseBrief, currentStruggle: "<b>Needs help</b>" }).success,
    ).toBe(false);
  });
});

