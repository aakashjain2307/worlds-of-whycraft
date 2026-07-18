import { copyFile, mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { MODEL_OUTPUT_FILES, type CodexAdapter, type GenerationRequest } from "./CodexAdapter.js";
import type { AdapterProgress } from "./progress.js";

export const DEMO_PROGRESS_FIXTURE: readonly AdapterProgress[] = Object.freeze([
  {
    stage: "interpreting",
    message: "Understanding the challenge",
    details: ["The tricky idea: a larger denominator can mean a smaller piece."],
  },
  {
    stage: "designing-law",
    message: "Writing the broken law",
    details: ["Lord Denominator has confused the Dragon Kingdom."],
  },
  {
    stage: "casting",
    message: "Casting the adventure",
    details: ["Professor Ember", "Baker Crumble", "Lord Denominator"],
  },
  {
    stage: "building-quests",
    message: "Building the quests",
    details: ["Dragon Bakery", "Skyship Hangar", "Potion Laboratory", "Final confrontation"],
  },
  {
    stage: "generating-art",
    message: "Summoning the artwork",
    details: ["Kingdom map", "Character portraits", "Restored-world celebration"],
  },
  {
    stage: "validating",
    message: "Checking the laws of the world",
    details: ["Exact fractions", "Reachable quests", "Friendly feedback", "Safe asset fallbacks"],
  },
  {
    stage: "playtesting",
    message: "Playtesting the world",
    details: [
      "Correct learner: passed",
      "Denominator-confused learner: received intervention",
      "Random clicker: failed",
      "All scenes: solvable",
    ],
  },
]);

export type CachedDemoAdapterOptions = {
  sourceDirectory: string;
  delayMs?: number;
};

export class CachedDemoAdapter implements CodexAdapter {
  readonly #sourceDirectory: string;
  readonly #delayMs: number;

  constructor(options: CachedDemoAdapterOptions) {
    this.#sourceDirectory = options.sourceDirectory;
    this.#delayMs = options.delayMs ?? 320;
  }

  async replayProgress(
    onProgress: (event: AdapterProgress) => void,
    signal: AbortSignal,
  ): Promise<void> {
    for (const event of DEMO_PROGRESS_FIXTURE) {
      throwIfAborted(signal);
      onProgress(event);
      await abortableDelay(this.#delayMs, signal);
    }
  }

  async generatePack(
    request: GenerationRequest,
    onProgress: (event: AdapterProgress) => void,
    signal: AbortSignal,
  ): Promise<void> {
    await this.replayProgress(onProgress, signal);
    throwIfAborted(signal);

    const available = new Set(await readdir(this.#sourceDirectory));
    for (const filename of MODEL_OUTPUT_FILES) {
      if (!available.has(filename)) {
        throw new Error(`Cached demo pack is missing ${filename}`);
      }
    }
    if (path.resolve(this.#sourceDirectory) === path.resolve(request.outputDirectory)) {
      return;
    }
    await mkdir(request.outputDirectory, { recursive: true });
    for (const filename of MODEL_OUTPUT_FILES) {
      await copyFile(
        path.join(this.#sourceDirectory, filename),
        path.join(request.outputDirectory, filename),
      );
    }
  }
}

function throwIfAborted(signal: AbortSignal): void {
  if (signal.aborted) {
    throw signal.reason instanceof Error ? signal.reason : new Error("Generation cancelled");
  }
}

function abortableDelay(delayMs: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) {
    return Promise.reject(
      signal.reason instanceof Error ? signal.reason : new Error("Generation cancelled"),
    );
  }
  if (delayMs <= 0) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, delayMs);
    const onAbort = () => {
      clearTimeout(timeout);
      reject(signal.reason instanceof Error ? signal.reason : new Error("Generation cancelled"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
