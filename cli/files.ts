import { randomUUID } from "node:crypto";
import type { Stats } from "node:fs";
import { lstat, readFile, rename, rm, writeFile } from "node:fs/promises";
import { UserError } from "./errors";

/** In the first line of every file that a later build may replace. */
export const WRITTEN_BY = 'Written by "keybtab build"';

async function orUndefined<T>(reading: Promise<T>): Promise<T | undefined> {
  try {
    return await reading;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return undefined;
    }
    throw error;
  }
}

export function readIfPresent(path: string): Promise<string | undefined> {
  return orUndefined(readFile(path, "utf8"));
}

/** Looks at the path itself, so a link is reported as a link. */
export function entryAt(path: string): Promise<Stats | undefined> {
  return orUndefined(lstat(path));
}

export async function refuseUnlessPlainFile(path: string): Promise<void> {
  const entry = await entryAt(path);
  if (entry?.isSymbolicLink()) {
    throw new UserError(
      `${path} is a link, so keybtab will not write to it. Put a real file there, or choose another folder.`,
    );
  }
  if (entry !== undefined && !entry.isFile()) {
    throw new UserError(
      `${path} is not a file, so keybtab cannot write it. Move it, or choose another folder.`,
    );
  }
}

export async function isWrittenByBuild(path: string): Promise<boolean> {
  const entry = await entryAt(path);
  if (!entry?.isFile()) {
    return false;
  }
  const [firstLine = ""] = (await readFile(path, "utf8")).split("\n", 1);
  return firstLine.includes(WRITTEN_BY);
}

export async function refuseUnlessOurs(path: string): Promise<void> {
  await refuseUnlessPlainFile(path);
  const exists = (await entryAt(path)) !== undefined;
  if (exists && !(await isWrittenByBuild(path))) {
    throw new UserError(
      `${path} was not written by keybtab, so it was left alone. Move or rename it, or choose another folder.`,
    );
  }
}

/** Writes beside the file and renames, so it is never left half written. */
export async function replaceFile(
  path: string,
  content: string,
  mode?: number,
): Promise<void> {
  await refuseUnlessPlainFile(path);
  const draft = `${path}.${randomUUID()}.tmp`;
  try {
    await writeFile(draft, content, { flag: "wx", mode });
    await rename(draft, path);
  } catch (error) {
    await rm(draft, { force: true });
    throw error;
  }
}
