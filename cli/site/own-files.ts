import { copyFile, mkdir, readdir, realpath, stat } from "node:fs/promises";
import { dirname, join } from "node:path";

export interface OwnFiles {
  /** Paths inside the site, with "/" between folders. */
  files: string[];
  /** Links that lead nowhere or back to a folder they are in. */
  brokenLinks: string[];
}

async function follow(path: string) {
  try {
    return await stat(path);
  } catch {
    return undefined;
  }
}

/** Links are followed, so the site gets a copy of what they point to. */
export async function listOwnFiles(root: string): Promise<OwnFiles> {
  const found: OwnFiles = { files: [], brokenLinks: [] };

  async function walk(place: string, parents: readonly string[]) {
    const folder = join(root, place);
    const real = await realpath(folder);
    if (parents.includes(real)) {
      found.brokenLinks.push(place);
      return;
    }
    for (const name of await readdir(folder)) {
      if (name.startsWith(".")) {
        continue;
      }
      const path = place === "" ? name : `${place}/${name}`;
      const target = await follow(join(root, path));
      if (target === undefined) {
        found.brokenLinks.push(path);
      } else if (target.isDirectory()) {
        await walk(path, [...parents, real]);
      } else if (target.isFile()) {
        found.files.push(path);
      }
    }
  }

  if ((await follow(root))?.isDirectory()) {
    await walk("", []);
  }
  return found;
}

export async function copyOwnFiles(
  root: string,
  site: string,
  files: readonly string[],
): Promise<void> {
  for (const file of files) {
    const destination = join(site, file);
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(join(root, file), destination);
  }
}
