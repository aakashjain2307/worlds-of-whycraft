import type { ErrorRequestHandler, Express, Request, Response } from "express";
import express from "express";
import { ZodError } from "zod";
import { loadServerConfig, type ServerConfig } from "./config.js";
import { GenerationOrchestrator } from "./generation/orchestrator.js";
import { StorageBoundaryError } from "./storage/AdventureStorage.js";
import type { GenerationProgressEvent } from "./types.js";
import { AdventurePackValidationError } from "./validation/adventurePack.js";
import { parentBriefSchema } from "./validation/parentBrief.js";

export async function createApp(config: ServerConfig = loadServerConfig()): Promise<Express> {
  const app = express();
  const orchestrator = new GenerationOrchestrator(config);
  await orchestrator.initialise();

  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb", strict: true }));
  app.locals.orchestrator = orchestrator;

  app.get("/api/health", (_request, response) => {
    response.json({
      ok: true,
      service: "worlds-of-whycraft-generation",
      demoMode: config.demoMode,
      generationMode: config.demoMode
        ? "demo"
        : config.codexApiKey
          ? "live"
          : "cached-fallback",
    });
  });

  app.post("/api/adventures", (request, response) => {
    const parsed = parentBriefSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({
        error: "invalid_parent_brief",
        message: "Please check the adventure details and try again.",
        issues: parsed.error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
      });
      return;
    }

    const creation = orchestrator.createAdventure(parsed.data);
    response.status(202).location(creation.packUrl).json({
      adventureId: creation.adventureId,
      progressUrl: creation.progressUrl,
    });
  });

  app.get("/api/adventures/:id/events", (request, response) => {
    const adventureId = request.params.id;
    const afterSequence = requestedSequence(request);
    const initialEvents = orchestrator.progress.snapshot(adventureId, afterSequence);
    if (initialEvents === null) {
      response.status(404).json({ error: "adventure_not_found", message: "That adventure forge was not found." });
      return;
    }

    response.status(200);
    response.set({
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    response.flushHeaders();
    response.write("retry: 1000\n\n");
    for (const event of initialEvents) writeServerSentEvent(response, event);

    if (orchestrator.progress.isTerminal(adventureId)) {
      response.end();
      return;
    }

    let unsubscribe: (() => void) | null = null;
    const close = () => {
      clearInterval(heartbeat);
      unsubscribe?.();
      if (!response.writableEnded) response.end();
    };
    const heartbeat = setInterval(() => {
      if (!response.writableEnded) response.write(": keep-alive\n\n");
    }, 15_000);
    unsubscribe = orchestrator.progress.subscribe(adventureId, (event) => {
      writeServerSentEvent(response, event);
      if (event.status === "ready" || event.status === "failed") close();
    });
    request.on("close", close);
  });

  app.get("/api/adventures/:id/status", (request, response) => {
    const events = orchestrator.progress.snapshot(request.params.id);
    if (events === null) {
      response.status(404).json({ error: "adventure_not_found", message: "That adventure forge was not found." });
      return;
    }
    response.json({
      adventureId: request.params.id,
      terminal: orchestrator.progress.isTerminal(request.params.id),
      events,
    });
  });

  app.get("/api/adventures/:id", async (request, response) => {
    const pack = await orchestrator.getValidatedPack(request.params.id);
    response.set("Cache-Control", "no-store").json(pack);
  });

  app.get("/api/adventures/:id/assets/:assetName", async (request, response) => {
    // Serving an asset is gated by validation of its owning pack on every request.
    const pack = await orchestrator.getValidatedPack(request.params.id);
    const registered = pack.assetPrompts.assets.some(
      (asset) => asset.file === `assets/${request.params.assetName}`,
    );
    if (!registered) {
      response.status(404).json({ error: "asset_not_found", message: "That artwork is unavailable." });
      return;
    }
    const asset = await orchestrator.storage.resolveAsset(request.params.id, request.params.assetName);
    if (asset === null) {
      response.status(404).json({ error: "asset_not_found", message: "That artwork is unavailable." });
      return;
    }
    response.set("Cache-Control", "public, max-age=31536000, immutable");
    response.sendFile(asset);
  });

  app.use((_request, response) => {
    response.status(404).json({ error: "not_found", message: "API route not found." });
  });

  app.use(errorHandler);
  return app;
}

const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof ZodError || error instanceof AdventurePackValidationError) {
    response.status(422).json({
      error: "pack_validation_failed",
      message: "This adventure did not pass the safety checks, so it was not served.",
    });
    return;
  }
  if (error instanceof StorageBoundaryError) {
    response.status(400).json({ error: "invalid_adventure_path", message: "That adventure id is not valid." });
    return;
  }
  if (isNodeError(error, "ENOENT")) {
    response.status(404).json({ error: "adventure_not_found", message: "That adventure is not available." });
    return;
  }
  if (isBodyParseError(error)) {
    response.status(400).json({ error: "invalid_json", message: "The request body must be valid JSON." });
    return;
  }

  console.error("Unexpected generation API error:", error);
  response.status(500).json({ error: "internal_error", message: "The forge hit a temporary problem." });
};

function writeServerSentEvent(response: Response, event: GenerationProgressEvent): void {
  if (response.writableEnded) return;
  response.write(`id: ${event.sequence}\n`);
  response.write(`data: ${JSON.stringify(event)}\n\n`);
}

function requestedSequence(request: Request): number {
  const value = request.get("Last-Event-ID") ?? request.query.after;
  const candidate = Array.isArray(value) ? value[0] : value;
  const parsed = Number.parseInt(typeof candidate === "string" ? candidate : "0", 10);
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 0;
}

function isNodeError(error: unknown, code: string): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error && error.code === code;
}

function isBodyParseError(error: unknown): boolean {
  return (
    error instanceof SyntaxError &&
    "status" in error &&
    typeof error.status === "number" &&
    error.status === 400
  );
}
