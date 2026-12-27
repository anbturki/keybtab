import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import * as z from "zod/mini";

const ROOT = "node_modules";
const PACKAGE_IN_PATH = /node_modules\/(?:@[^/]+\/)?[^/]+/g;
const LICENSE_FILE = /^(?:licen[cs]e|copying|notice)/i;
// Next ships its own copy of these, so their paths in the pages say "next".
const INSIDE_NEXT = ["react", "react-dom", "scheduler"];

const STYLESHEET = "src/app/globals.css";
const PACKAGE_IMPORT = /@import\s+["']((?:@[^/"']+\/)?[^./"'][^/"']*)/g;

const packageSchema = z.object({
  name: z.string(),
  version: z.string(),
  license: z.optional(z.string()),
});

const mapSchema = z.object({
  sources: z.optional(z.array(z.string())),
  sections: z.optional(
    z.array(z.object({ map: z.object({ sources: z.array(z.string()) }) })),
  ),
});

async function sourcesIn(mapFile: string): Promise<string[]> {
  const map = mapSchema.parse(JSON.parse(await readFile(mapFile, "utf8")));
  const sections = map.sections ?? [];
  return [
    ...(map.sources ?? []),
    ...sections.flatMap((section) => section.map.sources),
  ];
}

function packageFolder(source: string): string | undefined {
  const matches = [...source.matchAll(PACKAGE_IN_PATH)];
  const last = matches.at(-1);
  if (last === undefined) {
    return undefined;
  }
  const start = source.indexOf(ROOT);
  const nested = source.slice(start, last.index + last[0].length);
  const candidates = [nested, last[0]];
  return candidates.find((folder) => existsSync(join(folder, "package.json")));
}

async function noticeFor(folder: string): Promise<string> {
  const manifest = packageSchema.parse(
    JSON.parse(await readFile(join(folder, "package.json"), "utf8")),
  );
  const files = (await readdir(folder)).filter((file) =>
    LICENSE_FILE.test(file),
  );
  const texts = await Promise.all(
    files.map((file) => readFile(join(folder, file), "utf8")),
  );
  const heading = `${manifest.name} ${manifest.version} (${manifest.license ?? "see its repository"})`;
  return [heading, ...texts.map((text) => text.trim())].join("\n\n");
}

async function stylePackages(): Promise<string[]> {
  const styles = await readFile(STYLESHEET, "utf8");
  return [...styles.matchAll(PACKAGE_IMPORT)].map(([, name = ""]) =>
    join(ROOT, name),
  );
}

/** The licences of every library whose code ended up in the pages. */
export async function thirdPartyNotices(pages: string): Promise<string> {
  const maps = (await readdir(pages, { recursive: true })).filter((file) =>
    file.endsWith(".js.map"),
  );
  const sources = await Promise.all(
    maps.map((file) => sourcesIn(join(pages, file))),
  );
  const folders = new Set(
    sources
      .flat()
      .map(packageFolder)
      .filter((folder) => folder !== undefined),
  );
  if (folders.size === 0) {
    throw new Error(`No source maps in ${pages}, so no licences were found.`);
  }
  for (const name of INSIDE_NEXT) {
    const folder = join(ROOT, name);
    if (existsSync(folder)) {
      folders.add(folder);
    }
  }
  for (const folder of await stylePackages()) {
    folders.add(folder);
  }
  const notices = await Promise.all([...folders].sort().map(noticeFor));
  return `${notices.join(`\n\n${"-".repeat(72)}\n\n`)}\n`;
}
