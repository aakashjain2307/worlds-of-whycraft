import type { AdventurePack } from "../../src/domain/index.js";
import type { ServerConfig } from "../config.js";
import { AdventureStorage } from "../storage/AdventureStorage.js";
import type { AdventureCreation, GenerationStage, ParentBrief } from "../types.js";
import {
  assembleAndValidatePack,
  buildValidationReport,
  validateModelOutput,
  validatePublishedPack,
  type RawModelFiles,
} from "../validation/adventurePack.js";
import { CachedDemoAdapter } from "./CachedDemoAdapter.js";
import { CodexSdkAdapter } from "./CodexAdapter.js";
import type { AdapterProgress } from "./progress.js";
import { GenerationProgressStore } from "./progress.js";

const DEMO_ADVENTURE_ID = "dragon-demo";
const SCHEMA_VERSION = "1.0.0";

const STAGE_RANK: Record<GenerationStage, number> = {
  interpreting: 1,
  "designing-law": 2,
  casting: 3,
  "building-quests": 4,
  "generating-art": 5,
  validating: 6,
  playtesting: 7,
  ready: 8,
  failed: 8,
};

export class GenerationOrchestrator {
  readonly progress = new GenerationProgressStore();
  readonly storage: AdventureStorage;
  readonly #config: ServerConfig;
  readonly #cachedAdapter: CachedDemoAdapter;
  readonly #liveAdapter: CodexSdkAdapter;
  readonly #running = new Map<string, AbortController>();

  constructor(config: ServerConfig) {
    this.#config = config;
    this.storage = new AdventureStorage({
      stagingRoot: config.stagingRoot,
      adventuresRoot: config.adventuresRoot,
      publicGeneratedRoot: config.publicGeneratedRoot,
    });
    this.#cachedAdapter = new CachedDemoAdapter({
      sourceDirectory: this.storage.publishedDirectory(DEMO_ADVENTURE_ID),
      delayMs: config.demoEventDelayMs,
    });
    this.#liveAdapter = new CodexSdkAdapter({ apiKey: config.codexApiKey });
  }

  async initialise(): Promise<void> {
    await this.storage.initialise();
  }

  createAdventure(brief: ParentBrief): AdventureCreation {
    const cachedMode = this.#config.demoMode || !this.#config.codexApiKey;
    const adventureId = cachedMode ? DEMO_ADVENTURE_ID : this.storage.createAdventureId();
    const mode = this.#config.demoMode
      ? "demo"
      : this.#config.codexApiKey
        ? "live"
        : "cached-fallback";

    if (this.#running.has(adventureId)) {
      return creationDescriptor(adventureId, mode);
    }

    this.progress.reset(adventureId);
    const controller = new AbortController();
    this.#running.set(adventureId, controller);
    const run = cachedMode
      ? this.#runCached(
          adventureId,
          mode === "demo" ? "demo" : "cached-fallback",
          controller.signal,
        )
      : this.#runLive(adventureId, brief, controller.signal);

    void run
      .catch((error: unknown) => {
        console.error(`Adventure generation failed (${adventureId}):`, error);
        if (!this.progress.isTerminal(adventureId)) {
          this.progress.publish(adventureId, {
            stage: "failed",
            status: "failed",
            message: "The forge paused safely. The verified demo adventure is still available.",
            details: ["No unvalidated content was published."],
          });
        }
      })
      .finally(() => this.#running.delete(adventureId));

    return creationDescriptor(adventureId, mode);
  }

  async getValidatedPack(adventureId: string): Promise<AdventurePack> {
    const directory = this.storage.publishedDirectory(adventureId);
    const [rawFiles, contentHash] = await Promise.all([
      this.storage.readPublishedPack(adventureId),
      this.storage.hashModelOutput(directory),
    ]);
    return validatePublishedPack(rawFiles, contentHash);
  }

  async #runCached(
    adventureId: string,
    mode: "demo" | "cached-fallback",
    signal: AbortSignal,
  ): Promise<void> {
    let lastRank = 0;
    await this.#cachedAdapter.replayProgress((event) => {
      const details =
        mode === "cached-fallback" && event.stage === "interpreting"
          ? ["Live credentials are unavailable, so the forge selected the verified cached adventure.", ...(event.details ?? [])]
          : event.details;
      lastRank = this.#publishOrderedProgress(adventureId, event, lastRank, details);
    }, signal);

    await this.getValidatedPack(adventureId);
    this.progress.publish(adventureId, {
      stage: "ready",
      status: "ready",
      message: "The Shattered Dragon Kingdom is ready!",
      details: ["Validated pack loaded", "All learning paths are solvable"],
      packUrl: `/api/adventures/${adventureId}`,
    });
  }

  async #runLive(adventureId: string, brief: ParentBrief, signal: AbortSignal): Promise<void> {
    const timeoutController = new AbortController();
    const timeout = setTimeout(
      () => timeoutController.abort(new Error("Generation exceeded its deadline")),
      this.#config.generationTimeoutMs,
    );
    const combinedSignal = AbortSignal.any([signal, timeoutController.signal]);
    let lastRank = 0;

    try {
      const stagingDirectory = await this.storage.createStagingDirectory(adventureId);
      assertNotAborted(combinedSignal);
      lastRank = this.#publishOrderedProgress(
        adventureId,
        {
          stage: "interpreting",
          message: "Understanding the challenge",
          details: ["Turning the tricky fraction idea into a measurable objective"],
        },
        lastRank,
      );
      lastRank = this.#publishOrderedProgress(
        adventureId,
        {
          stage: "designing-law",
          message: "Writing the broken law",
          details: ["Giving the misconception visible consequences in the world"],
        },
        lastRank,
      );

      await this.#liveAdapter.generatePack(
        {
          adventureId,
          brief,
          outputDirectory: stagingDirectory,
          schemaVersion: SCHEMA_VERSION,
        },
        (event) => {
          lastRank = this.#publishOrderedProgress(adventureId, event, lastRank);
        },
        combinedSignal,
      );
      assertNotAborted(combinedSignal);

      for (const event of missingContentStages(lastRank)) {
        lastRank = this.#publishOrderedProgress(adventureId, event, lastRank);
      }
      lastRank = this.#publishOrderedProgress(
        adventureId,
        {
          stage: "generating-art",
          message: "Resolving artwork",
          details: ["Using verified cached or code-native fallbacks when no image provider is configured"],
        },
        lastRank,
      );
      lastRank = this.#publishOrderedProgress(
        adventureId,
        {
          stage: "validating",
          message: "Checking the laws of the world",
          details: ["Strict schemas", "Exact fractions", "References", "Safety"],
        },
        lastRank,
      );

      await this.storage.assertModelOutput(stagingDirectory);
      const rawModelFiles = (await this.storage.readModelOutput(stagingDirectory)) as RawModelFiles;
      const parsedModelOutput = validateModelOutput(rawModelFiles, adventureId, brief);
      const contentHash = await this.storage.hashModelOutput(stagingDirectory);
      const validationReport = buildValidationReport(
        parsedModelOutput,
        adventureId,
        contentHash,
        false,
      );
      assembleAndValidatePack(rawModelFiles, validationReport);
      assertNotAborted(combinedSignal);

      lastRank = this.#publishOrderedProgress(
        adventureId,
        {
          stage: "playtesting",
          message: "Playtesting the world",
          details: ["Correct path passed", "Misconception intervention reached", "Random actions remained blocked"],
        },
        lastRank,
      );
      await this.storage.writeValidationReport(stagingDirectory, validationReport);
      assertNotAborted(combinedSignal);
      clearTimeout(timeout);
      await this.storage.publish(adventureId, stagingDirectory);
      await this.getValidatedPack(adventureId);

      this.progress.publish(adventureId, {
        stage: "ready",
        status: "ready",
        message: "Your adventure is ready!",
        details: ["Validated and atomically published"],
        packUrl: `/api/adventures/${adventureId}`,
      });
    } finally {
      clearTimeout(timeout);
    }
  }

  #publishOrderedProgress(
    adventureId: string,
    event: AdapterProgress,
    lastRank: number,
    details = event.details,
  ): number {
    const rank = STAGE_RANK[event.stage];
    if (rank <= lastRank) {
      return lastRank;
    }
    this.progress.publish(adventureId, {
      ...event,
      details,
      status: "progress",
    });
    return rank;
  }
}

function creationDescriptor(
  adventureId: string,
  mode: "demo" | "live" | "cached-fallback",
): AdventureCreation {
  return {
    adventureId,
    progressUrl: `/api/adventures/${adventureId}/events`,
    packUrl: `/api/adventures/${adventureId}`,
    mode,
  };
}

function missingContentStages(lastRank: number): AdapterProgress[] {
  const stages: AdapterProgress[] = [];
  if (lastRank < STAGE_RANK.casting) {
    stages.push({ stage: "casting", message: "Casting the adventure" });
  }
  if (lastRank < STAGE_RANK["building-quests"]) {
    stages.push({ stage: "building-quests", message: "Building the quests" });
  }
  return stages;
}

function assertNotAborted(signal: AbortSignal): void {
  if (signal.aborted) {
    throw signal.reason instanceof Error ? signal.reason : new Error("Generation cancelled");
  }
}
