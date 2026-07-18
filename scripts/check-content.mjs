import { lstat, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const REQUIRED_FILES = [
  "parent-brief.json",
  "learning-quest-bible.json",
  "world.json",
  "characters.json",
  "scenes.json",
  "dialogue.json",
  "misconceptions.json",
  "asset-prompts.json",
  "playtest-plan.json",
  "validation-report.json",
];

const EXECUTABLE_EXTENSION = /\.(?:cjs|css|html|js|jsx|mjs|sh|ts|tsx)$/iu;
const MARKUP_OR_SCRIPT = /<\/?[a-z][^>]*>|javascript:|data:text\/html|on(?:click|error|load)\s*=/iu;
const SHAMING_OR_MASTERY_CLAIM =
  /\b(?:you(?:'re| are) (?:bad|stupid|hopeless)|wrong again|obviously wrong|(?:has|have|fully) mastered)\b/iu;

const adventuresRoot = path.join(process.cwd(), "generated", "adventures");
const failures = [];
let checkedPacks = 0;
let sawDragonDemo = false;

try {
  const entries = await readdir(adventuresRoot, { withFileTypes: true });
  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    if (entry.name.startsWith(".")) continue;
    if (entry.isSymbolicLink()) {
      failures.push(`${entry.name}: adventure directories may not be symlinks`);
      continue;
    }
    if (!entry.isDirectory()) continue;
    await checkPack(path.join(adventuresRoot, entry.name), entry.name);
    if (entry.name === "dragon-demo") sawDragonDemo = true;
    checkedPacks += 1;
  }
} catch (error) {
  if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) {
    failures.push(`Unable to inspect generated adventures: ${messageOf(error)}`);
  }
}

if (!sawDragonDemo) failures.push("missing required generated/adventures/dragon-demo pack");

if (failures.length > 0) {
  for (const failure of failures) console.error(`content: ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Content checks passed (${checkedPacks} adventure pack${checkedPacks === 1 ? "" : "s"}).`);
}

async function checkPack(directory, packName) {
  const entries = await readdir(directory, { withFileTypes: true });
  const names = new Set(entries.map((entry) => entry.name));

  for (const filename of REQUIRED_FILES) {
    if (!names.has(filename)) failures.push(`${packName}: missing ${filename}`);
  }

  for (const entry of entries) {
    if (entry.isSymbolicLink()) {
      failures.push(`${packName}: symlinks are not allowed (${entry.name})`);
    }
    if (entry.isFile() && EXECUTABLE_EXTENSION.test(entry.name)) {
      failures.push(`${packName}: executable presentation file is not allowed (${entry.name})`);
    }
  }

  const parsed = new Map();
  for (const filename of REQUIRED_FILES) {
    if (!names.has(filename)) continue;
    const filePath = path.join(directory, filename);
    const stats = await lstat(filePath);
    if (!stats.isFile() || stats.isSymbolicLink()) continue;
    if (stats.size > 512 * 1024) {
      failures.push(`${packName}/${filename}: file exceeds 512 KiB`);
      continue;
    }

    try {
      const value = JSON.parse(await readFile(filePath, "utf8"));
      parsed.set(filename, value);
      scanStrings(value, `${packName}/${filename}`);
    } catch (error) {
      failures.push(`${packName}/${filename}: invalid JSON (${messageOf(error)})`);
    }
  }

  checkDialogue(parsed.get("dialogue.json"), packName);
  checkAssets(parsed.get("asset-prompts.json"), packName);
  checkValidationReport(parsed.get("validation-report.json"), packName);
}

function scanStrings(value, location, key = "root") {
  if (typeof value === "string") {
    if (MARKUP_OR_SCRIPT.test(value)) failures.push(`${location}.${key}: markup or script-like content`);
    if (SHAMING_OR_MASTERY_CLAIM.test(value)) {
      failures.push(`${location}.${key}: shaming language or unsupported mastery claim`);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((child, index) => scanStrings(child, location, `${key}[${index}]`));
    return;
  }
  if (value !== null && typeof value === "object") {
    for (const [childKey, child] of Object.entries(value)) {
      scanStrings(child, location, `${key}.${childKey}`);
    }
  }
}

function checkDialogue(document, packName) {
  if (!document || !Array.isArray(document.lines)) return;
  for (const line of document.lines) {
    if (!line || typeof line.text !== "string") continue;
    const sentenceCount = line.text.split(/[.!?]+/u).filter((part) => part.trim()).length;
    if (sentenceCount > 2) {
      failures.push(`${packName}/dialogue.json:${String(line.id ?? "line")}: more than two sentences`);
    }
  }
}

function checkAssets(document, packName) {
  if (!document || !Array.isArray(document.assets)) return;
  for (const asset of document.assets) {
    if (asset?.fallback?.kind !== "code-native" || typeof asset?.fallback?.id !== "string") {
      failures.push(
        `${packName}/asset-prompts.json:${String(asset?.id ?? "asset")}: missing code-native fallback`,
      );
    }
  }
}

function checkValidationReport(report, packName) {
  if (!report || typeof report !== "object") return;
  if (report.publication?.status !== "published" || report.publication?.allBlockingChecksPassed !== true) {
    failures.push(`${packName}/validation-report.json: pack is not marked safely published`);
  }
  if (!Array.isArray(report.checks) || report.checks.some((check) => check?.status === "failed")) {
    failures.push(`${packName}/validation-report.json: contains a failed or missing validation check`);
  }
}

function messageOf(error) {
  return error instanceof Error ? error.message : String(error);
}
