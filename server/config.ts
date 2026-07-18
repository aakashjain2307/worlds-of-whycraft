import { fileURLToPath } from "node:url";
import path from "node:path";

const PROJECT_ROOT = path.resolve(fileURLToPath(new URL("../", import.meta.url)));

function booleanFromEnvironment(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) {
    return fallback;
  }

  return !["0", "false", "no", "off"].includes(value.trim().toLowerCase());
}

function integerFromEnvironment(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : fallback;
}

export type ServerConfig = {
  host: "127.0.0.1";
  port: number;
  demoMode: boolean;
  demoEventDelayMs: number;
  generatedRoot: string;
  stagingRoot: string;
  adventuresRoot: string;
  publicGeneratedRoot: string;
  codexApiKey?: string;
  generationTimeoutMs: number;
};

export function loadServerConfig(environment: NodeJS.ProcessEnv = process.env): ServerConfig {
  const generatedRoot = path.join(PROJECT_ROOT, "generated");

  return {
    host: "127.0.0.1",
    port: integerFromEnvironment(environment.PORT, 8787),
    // The showcase must work offline unless live generation is explicitly enabled.
    demoMode: booleanFromEnvironment(environment.DEMO_MODE, true),
    demoEventDelayMs: integerFromEnvironment(environment.DEMO_EVENT_DELAY_MS, 320),
    generatedRoot,
    stagingRoot: path.join(generatedRoot, ".staging"),
    adventuresRoot: path.join(generatedRoot, "adventures"),
    publicGeneratedRoot: path.join(PROJECT_ROOT, "public", "generated"),
    codexApiKey: environment.CODEX_API_KEY,
    generationTimeoutMs: integerFromEnvironment(environment.GENERATION_TIMEOUT_MS, 120_000),
  };
}

export { PROJECT_ROOT };

