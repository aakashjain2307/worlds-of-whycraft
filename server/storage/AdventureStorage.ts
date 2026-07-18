import { createHash, randomUUID } from "node:crypto";
import {
  access,
  lstat,
  mkdir,
  readFile,
  readdir,
  realpath,
  rename,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { MODEL_OUTPUT_FILES, PUBLISHED_ROOT_FILES } from "../generation/CodexAdapter.js";

const ADVENTURE_ID_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/u;
const ASSET_NAME_PATTERN = /^[a-z0-9][a-z0-9._-]{0,100}\.(?:png|webp)$/u;
const MAX_FILE_BYTES = 512 * 1024;
const MAX_PACK_BYTES = 4 * 1024 * 1024;
const MAX_JSON_DEPTH = 32;

export type RawAdventureFiles = Record<(typeof PUBLISHED_ROOT_FILES)[number], unknown>;
export type RawModelOutputFiles = Record<(typeof MODEL_OUTPUT_FILES)[number], unknown>;

export class StorageBoundaryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StorageBoundaryError";
  }
}

export type AdventureStorageOptions = {
  stagingRoot: string;
  adventuresRoot: string;
  publicGeneratedRoot: string;
};

export class AdventureStorage {
  readonly #stagingRoot: string;
  readonly #adventuresRoot: string;
  readonly #publicGeneratedRoot: string;

  constructor(options: AdventureStorageOptions) {
    this.#stagingRoot = path.resolve(options.stagingRoot);
    this.#adventuresRoot = path.resolve(options.adventuresRoot);
    this.#publicGeneratedRoot = path.resolve(options.publicGeneratedRoot);
  }

  async initialise(): Promise<void> {
    await Promise.all([
      mkdir(this.#stagingRoot, { recursive: true }),
      mkdir(this.#adventuresRoot, { recursive: true }),
    ]);
    await Promise.all([
      assertDirectoryIsNotSymlink(this.#stagingRoot),
      assertDirectoryIsNotSymlink(this.#adventuresRoot),
    ]);
  }

  createAdventureId(): string {
    return `adventure-${randomUUID()}`;
  }

  publishedDirectory(adventureId: string): string {
    assertAdventureId(adventureId);
    return resolveInside(this.#adventuresRoot, adventureId);
  }

  async createStagingDirectory(adventureId: string): Promise<string> {
    assertAdventureId(adventureId);
    await mkdir(this.#stagingRoot, { recursive: true });
    await assertDirectoryIsNotSymlink(this.#stagingRoot);

    const stagingDirectory = resolveInside(this.#stagingRoot, adventureId);
    await mkdir(stagingDirectory, { recursive: false });
    await assertDirectoryIsNotSymlink(stagingDirectory);

    const actualRoot = await realpath(this.#stagingRoot);
    const actualDirectory = await realpath(stagingDirectory);
    if (!isInside(actualRoot, actualDirectory)) {
      throw new StorageBoundaryError("Staging directory escaped its configured root");
    }
    return actualDirectory;
  }

  async assertModelOutput(directory: string): Promise<void> {
    const expected = new Set<string>(MODEL_OUTPUT_FILES);
    const entries = await readdir(directory, { withFileTypes: true });

    for (const entry of entries) {
      if (!entry.isFile() || entry.isSymbolicLink()) {
        throw new StorageBoundaryError(`Generated output must contain root JSON files only: ${entry.name}`);
      }
      if (!expected.delete(entry.name)) {
        throw new StorageBoundaryError(`Unexpected generated file: ${entry.name}`);
      }
    }
    if (expected.size > 0) {
      throw new StorageBoundaryError(`Missing generated files: ${[...expected].join(", ")}`);
    }

    await readJsonFiles(directory, MODEL_OUTPUT_FILES);
  }

  async readPublishedPack(adventureId: string): Promise<RawAdventureFiles> {
    const directory = this.publishedDirectory(adventureId);
    await assertDirectoryIsNotSymlink(directory);
    await assertPublishedLayout(directory);
    return readJsonFiles(directory, PUBLISHED_ROOT_FILES);
  }

  async readModelOutput(directory: string): Promise<RawModelOutputFiles> {
    return readJsonFiles(directory, MODEL_OUTPUT_FILES);
  }

  async hashModelOutput(directory: string): Promise<string> {
    const hash = createHash("sha256");
    for (const filename of MODEL_OUTPUT_FILES) {
      const file = await readFile(path.join(directory, filename));
      hash.update(filename);
      hash.update("\0");
      hash.update(file);
      hash.update("\0");
    }
    return `sha256:${hash.digest("hex")}`;
  }

  async writeValidationReport(directory: string, report: unknown): Promise<void> {
    const destination = path.join(directory, "validation-report.json");
    await writeFile(destination, `${JSON.stringify(report, null, 2)}\n`, {
      encoding: "utf8",
      flag: "wx",
      mode: 0o600,
    });
  }

  async publish(adventureId: string, stagingDirectory: string): Promise<string> {
    assertAdventureId(adventureId);
    const expectedStaging = resolveInside(this.#stagingRoot, adventureId);
    const actualStaging = await realpath(stagingDirectory);
    const actualStagingRoot = await realpath(this.#stagingRoot);
    if (path.resolve(expectedStaging) !== path.resolve(actualStaging)) {
      throw new StorageBoundaryError("Only the adventure's own staging directory may be published");
    }
    if (!isInside(actualStagingRoot, actualStaging)) {
      throw new StorageBoundaryError("Staged adventure escaped its configured root");
    }

    const destination = this.publishedDirectory(adventureId);
    try {
      await access(destination);
      throw new StorageBoundaryError(`Adventure already exists: ${adventureId}`);
    } catch (error) {
      if (error instanceof StorageBoundaryError) {
        throw error;
      }
    }

    await rename(actualStaging, destination);
    return destination;
  }

  async resolveAsset(adventureId: string, assetName: string): Promise<string | null> {
    assertAdventureId(adventureId);
    if (!ASSET_NAME_PATTERN.test(assetName)) {
      return null;
    }

    const candidates = [
      {
        root: path.join(this.publishedDirectory(adventureId), "assets"),
        file: path.join(this.publishedDirectory(adventureId), "assets", assetName),
      },
      {
        root: resolveInside(this.#publicGeneratedRoot, adventureId),
        file: resolveInside(this.#publicGeneratedRoot, adventureId, assetName),
      },
    ];
    for (const candidate of candidates) {
      try {
        await assertDirectoryIsNotSymlink(candidate.root);
        const originalStats = await lstat(candidate.file);
        const [actualRoot, actualFile] = await Promise.all([
          realpath(candidate.root),
          realpath(candidate.file),
        ]);
        if (!isInside(actualRoot, actualFile)) {
          continue;
        }
        if (
          originalStats.isFile() &&
          !originalStats.isSymbolicLink() &&
          originalStats.size <= 8 * 1024 * 1024 &&
          (await hasExpectedImageSignature(actualFile, assetName))
        ) {
          return actualFile;
        }
      } catch {
        // Try the next safe local candidate.
      }
    }
    return null;
  }
}

async function hasExpectedImageSignature(filePath: string, filename: string): Promise<boolean> {
  const bytes = await readFile(filePath);
  if (filename.endsWith(".png")) {
    const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    return pngSignature.every((byte, index) => bytes[index] === byte);
  }
  return (
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  );
}

async function readJsonFiles<T extends readonly string[]>(
  directory: string,
  filenames: T,
): Promise<Record<T[number], unknown>> {
  const output: Partial<Record<T[number], unknown>> = {};
  let totalBytes = 0;

  for (const filename of filenames) {
    const filePath = path.join(directory, filename);
    const stats = await lstat(filePath);
    if (!stats.isFile() || stats.isSymbolicLink()) {
      throw new StorageBoundaryError(`${filename} must be a regular file`);
    }
    if (stats.size > MAX_FILE_BYTES) {
      throw new StorageBoundaryError(`${filename} exceeds the per-file size limit`);
    }
    totalBytes += stats.size;
    if (totalBytes > MAX_PACK_BYTES) {
      throw new StorageBoundaryError("Adventure JSON exceeds the total size limit");
    }

    const text = await readFile(filePath, "utf8");
    let parsed: unknown;
    try {
      parsed = JSON.parse(text) as unknown;
    } catch (error) {
      throw new StorageBoundaryError(
        `${filename} is not valid JSON: ${error instanceof Error ? error.message : "parse error"}`,
      );
    }
    assertJsonDepth(parsed, filename);
    output[filename as T[number]] = parsed;
  }

  return output as Record<T[number], unknown>;
}

function assertJsonDepth(value: unknown, filename: string, depth = 0): void {
  if (depth > MAX_JSON_DEPTH) {
    throw new StorageBoundaryError(`${filename} exceeds the JSON nesting limit`);
  }
  if (Array.isArray(value)) {
    for (const child of value) {
      assertJsonDepth(child, filename, depth + 1);
    }
  } else if (value !== null && typeof value === "object") {
    for (const child of Object.values(value)) {
      assertJsonDepth(child, filename, depth + 1);
    }
  }
}

async function assertDirectoryIsNotSymlink(directory: string): Promise<void> {
  const stats = await lstat(directory);
  if (!stats.isDirectory() || stats.isSymbolicLink()) {
    throw new StorageBoundaryError(`Expected a real directory: ${directory}`);
  }
}

async function assertPublishedLayout(directory: string): Promise<void> {
  const requiredFiles = new Set<string>(PUBLISHED_ROOT_FILES);
  const allowedDirectories = new Set(["assets", "traces"]);
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isSymbolicLink()) {
      throw new StorageBoundaryError(`Published packs may not contain root symlinks: ${entry.name}`);
    }
    if (entry.isFile() && requiredFiles.delete(entry.name)) {
      continue;
    }
    if (entry.isDirectory() && allowedDirectories.has(entry.name)) {
      continue;
    }
    throw new StorageBoundaryError(`Unexpected published pack entry: ${entry.name}`);
  }
  if (requiredFiles.size > 0) {
    throw new StorageBoundaryError(`Published pack is missing: ${[...requiredFiles].join(", ")}`);
  }
}

function assertAdventureId(adventureId: string): void {
  if (!ADVENTURE_ID_PATTERN.test(adventureId)) {
    throw new StorageBoundaryError("Invalid adventure id");
  }
}

function resolveInside(root: string, ...segments: string[]): string {
  const target = path.resolve(root, ...segments);
  if (!isInside(path.resolve(root), target)) {
    throw new StorageBoundaryError("Path escaped its configured root");
  }
  return target;
}

function isInside(root: string, target: string): boolean {
  return target === root || target.startsWith(`${root}${path.sep}`);
}
