import { describe, expect, it } from "vitest";
import { GenerationProgressStore } from "./progress.js";

describe("GenerationProgressStore", () => {
  it("assigns deterministic monotonic sequences and supports replay", () => {
    const store = new GenerationProgressStore();
    store.reset("dragon-demo");
    store.publish("dragon-demo", {
      stage: "interpreting",
      status: "progress",
      message: "Understanding the challenge",
    });
    store.publish("dragon-demo", {
      stage: "designing-law",
      status: "progress",
      message: "Writing the broken law",
    });

    expect(store.snapshot("dragon-demo")?.map((event) => event.sequence)).toEqual([1, 2]);
    expect(store.snapshot("dragon-demo", 1)?.map((event) => event.sequence)).toEqual([2]);
  });

  it("closes a job after a terminal event", () => {
    const store = new GenerationProgressStore();
    store.reset("dragon-demo");
    store.publish("dragon-demo", {
      stage: "ready",
      status: "ready",
      message: "Ready",
    });

    expect(store.isTerminal("dragon-demo")).toBe(true);
    expect(() =>
      store.publish("dragon-demo", {
        stage: "failed",
        status: "failed",
        message: "Too late",
      }),
    ).toThrow(/already terminal/u);
  });
});

