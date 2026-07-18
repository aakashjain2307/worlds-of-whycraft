import type { GenerationProgressEvent, GenerationStage } from "../types.js";

export type ProgressListener = (event: GenerationProgressEvent) => void;

type JobState = {
  events: GenerationProgressEvent[];
  listeners: Set<ProgressListener>;
  terminal: boolean;
};

export class GenerationProgressStore {
  readonly #jobs = new Map<string, JobState>();

  reset(adventureId: string): void {
    this.#jobs.set(adventureId, { events: [], listeners: new Set(), terminal: false });
  }

  has(adventureId: string): boolean {
    return this.#jobs.has(adventureId);
  }

  publish(
    adventureId: string,
    event: Omit<GenerationProgressEvent, "sequence">,
  ): GenerationProgressEvent {
    const job = this.#jobs.get(adventureId);
    if (!job) {
      throw new Error(`Unknown generation job: ${adventureId}`);
    }
    if (job.terminal) {
      throw new Error(`Generation job is already terminal: ${adventureId}`);
    }

    const published = Object.freeze({
      ...event,
      ...(event.details ? { details: Object.freeze([...event.details]) } : {}),
      sequence: job.events.length + 1,
    });
    job.events.push(published);
    job.terminal = event.status === "ready" || event.status === "failed";
    for (const listener of job.listeners) {
      listener(published);
    }
    return published;
  }

  snapshot(adventureId: string, afterSequence = 0): readonly GenerationProgressEvent[] | null {
    const job = this.#jobs.get(adventureId);
    if (!job) {
      return null;
    }
    return job.events.filter((event) => event.sequence > afterSequence);
  }

  isTerminal(adventureId: string): boolean {
    return this.#jobs.get(adventureId)?.terminal ?? false;
  }

  subscribe(adventureId: string, listener: ProgressListener): (() => void) | null {
    const job = this.#jobs.get(adventureId);
    if (!job) {
      return null;
    }
    job.listeners.add(listener);
    return () => job.listeners.delete(listener);
  }
}

export type AdapterProgress = {
  stage: Exclude<GenerationStage, "ready" | "failed">;
  message: string;
  details?: readonly string[];
};
