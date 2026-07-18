export const GENERATION_STAGES = [
  "interpreting",
  "designing-law",
  "casting",
  "building-quests",
  "generating-art",
  "validating",
  "playtesting",
  "ready",
  "failed",
] as const;

export type GenerationStage = (typeof GENERATION_STAGES)[number];

export type GenerationProgressEvent = {
  sequence: number;
  stage: GenerationStage;
  message: string;
  status: "progress" | "ready" | "failed";
  details?: readonly string[];
  packUrl?: string;
};

export type ParentBrief = {
  concept: "comparing-fractions";
  age: number;
  interest: "dragons-and-magic" | "space-explorers" | "football-academy";
  currentStruggle: string;
  sessionMinutes: number;
};

export type AdventureCreation = {
  adventureId: string;
  progressUrl: string;
  packUrl: string;
  mode: "demo" | "live" | "cached-fallback";
};

