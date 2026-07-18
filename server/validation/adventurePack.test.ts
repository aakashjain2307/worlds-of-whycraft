import { describe, expect, it } from "vitest";
import { loadServerConfig } from "../config.js";
import { GenerationOrchestrator } from "../generation/orchestrator.js";
import { validatePublishedPack } from "./adventurePack.js";

describe("published adventure trust boundary", () => {
  it("validates the committed demo pack before returning it", async () => {
    const orchestrator = new GenerationOrchestrator(
      loadServerConfig({ DEMO_MODE: "true", DEMO_EVENT_DELAY_MS: "0" }),
    );
    await orchestrator.initialise();

    const pack = await orchestrator.getValidatedPack("dragon-demo");
    expect(pack.learningQuestBible.title).toBe("The Shattered Dragon Kingdom");
    expect(pack.validationReport.publication.allBlockingChecksPassed).toBe(true);
  });

  it("fails closed when the expected content hash differs", async () => {
    const orchestrator = new GenerationOrchestrator(loadServerConfig({ DEMO_MODE: "true" }));
    await orchestrator.initialise();
    const raw = await orchestrator.storage.readPublishedPack("dragon-demo");

    expect(() => validatePublishedPack(raw, `sha256:${"0".repeat(64)}`)).toThrow(
      /content hash/u,
    );
  });
});

