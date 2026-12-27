import { appendFile } from "node:fs/promises";
import { join } from "node:path";
import { parseEnv } from "node:util";
import {
  DEFAULT_SETTINGS,
  type Settings,
  type SettingsInput,
  settingsSchema,
} from "@/lib/settings/schema";
import { withEnvValues } from "./env-file";
import { UserError } from "./errors";
import { readIfPresent, refuseUnlessPlainFile, replaceFile } from "./files";
import { SECRETS_FILE, SETTINGS_FILE, SITE_DIR } from "./paths";

const PRIVATE_MODE = 0o600;
const IGNORE_FILE = ".gitignore";
const IGNORED = [SECRETS_FILE, SETTINGS_FILE, `${SITE_DIR}/`, ".wrangler/"];

export const SECRET_NAMES = [
  "CLOUDFLARE_API_TOKEN",
  "CLOUDFLARE_ACCOUNT_ID",
] as const;
export type SecretName = (typeof SECRET_NAMES)[number];
export type Secrets = Partial<Record<SecretName, string>>;

export function checkSettings(value: unknown, source: string): Settings {
  const result = settingsSchema.safeParse(value);
  if (result.success) {
    return result.data;
  }
  const problems = result.error.issues.map((issue) => {
    const name = issue.path.join(".");
    if (issue.code === "unrecognized_keys") {
      const keys = issue.keys.map((key) => [...issue.path, key].join("."));
      return `  ${keys.join(", ")}: not a setting`;
    }
    if (issue.code === "invalid_value") {
      return `  ${name}: must be one of ${issue.values.join(", ")}`;
    }
    return `  ${name || "settings"}: ${issue.message}`;
  });
  throw new UserError(`${source} has a problem:\n${problems.join("\n")}`);
}

export async function hasSettings(folder: string): Promise<boolean> {
  return (await readIfPresent(join(folder, SETTINGS_FILE))) !== undefined;
}

export async function readSettings(folder: string): Promise<Settings> {
  const path = join(folder, SETTINGS_FILE);
  const text = await readIfPresent(path);
  if (text === undefined) {
    return DEFAULT_SETTINGS;
  }
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new UserError(`${path} is not valid JSON: ${reason}`);
  }
  return checkSettings(value, path);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function changesOnly(value: unknown, fallback: unknown): unknown {
  if (!isPlainObject(value) || !isPlainObject(fallback)) {
    const isSame = JSON.stringify(value) === JSON.stringify(fallback);
    return isSame ? undefined : value;
  }
  const changed = Object.entries(value)
    .map(([key, entry]) => [key, changesOnly(entry, fallback[key])])
    .filter(([, entry]) => entry !== undefined);
  return changed.length === 0 ? undefined : Object.fromEntries(changed);
}

/** Only what differs from the defaults, so new defaults reach old folders. */
export function changedSettings(settings: Settings): SettingsInput {
  return (changesOnly(settings, DEFAULT_SETTINGS) ?? {}) as SettingsInput;
}

export async function writeSettings(
  folder: string,
  settings: Settings,
): Promise<void> {
  const content = `${JSON.stringify(changedSettings(settings), null, 2)}\n`;
  await replaceFile(join(folder, SETTINGS_FILE), content, PRIVATE_MODE);
}

function pickSecrets(source: Readonly<Record<string, string | undefined>>) {
  const secrets: Secrets = {};
  for (const name of SECRET_NAMES) {
    if (source[name]) {
      secrets[name] = source[name];
    }
  }
  return secrets;
}

export function environmentSecrets(): Secrets {
  return pickSecrets(process.env);
}

/** The environment wins over the saved file. */
export async function readSecrets(folder: string): Promise<Secrets> {
  const text = await readIfPresent(join(folder, SECRETS_FILE));
  return { ...pickSecrets(parseEnv(text ?? "")), ...environmentSecrets() };
}

export async function writeSecrets(
  folder: string,
  secrets: Secrets,
): Promise<void> {
  const path = join(folder, SECRETS_FILE);
  const current = (await readIfPresent(path)) ?? "";
  await replaceFile(path, withEnvValues(current, secrets), PRIVATE_MODE);
}

/** The files here belong to the person, so none may be a link to elsewhere. */
export async function refuseLinkedFiles(folder: string): Promise<void> {
  for (const name of [SETTINGS_FILE, SECRETS_FILE, IGNORE_FILE]) {
    await refuseUnlessPlainFile(join(folder, name));
  }
}

export async function ignoreGeneratedFiles(folder: string): Promise<void> {
  const path = join(folder, IGNORE_FILE);
  const current = (await readIfPresent(path)) ?? "";
  const present = new Set(current.split("\n").map((line) => line.trim()));
  const missing = IGNORED.filter((entry) => !present.has(entry));
  if (missing.length === 0) {
    return;
  }
  const start = current === "" || current.endsWith("\n") ? "" : "\n";
  await appendFile(path, `${start}${missing.join("\n")}\n`);
}
