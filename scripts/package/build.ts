import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { thirdPartyNotices } from "./notices";

const PAGES = "out";
const PACKAGE = "dist";
const MAP_LINK = /\n?\/\/# sourceMappingURL=\S+\s*$/;
const POSTHOG_KEY = /phc_[A-Za-z0-9]{20,}/;

/** The pages are published, so a key from someone's own setup must not be in them. */
async function refuseKeys(): Promise<void> {
  const files = (await readdir(PAGES, { recursive: true })).filter((file) =>
    /\.(?:js|html|txt)$/.test(file),
  );
  for (const file of files) {
    if (POSTHOG_KEY.test(await readFile(join(PAGES, file), "utf8"))) {
      throw new Error(`${file} contains a PostHog key.`);
    }
  }
}

async function dropSourceMaps(pages: string): Promise<void> {
  const files = await readdir(pages, { recursive: true });
  await Promise.all(
    files.map(async (file) => {
      const path = join(pages, file);
      if (file.endsWith(".map")) {
        await rm(path);
      } else if (file.endsWith(".js")) {
        const code = await readFile(path, "utf8");
        await writeFile(path, code.replace(MAP_LINK, "\n"));
      }
    }),
  );
}

await refuseKeys();
await rm(PACKAGE, { recursive: true, force: true });
await mkdir(PACKAGE);
await cp(PAGES, join(PACKAGE, "app"), { recursive: true });
await writeFile(
  join(PACKAGE, "THIRD_PARTY.txt"),
  await thirdPartyNotices(PAGES),
);
await dropSourceMaps(join(PACKAGE, "app"));
await cp("cli/fonts", join(PACKAGE, "fonts"), { recursive: true });
const result = await Bun.build({
  entrypoints: ["cli/main.ts"],
  outdir: PACKAGE,
  naming: "cli.js",
  target: "node",
  packages: "external",
  banner: "#!/usr/bin/env node",
});
if (!result.success) {
  throw new AggregateError(result.logs, "The command line did not build.");
}
