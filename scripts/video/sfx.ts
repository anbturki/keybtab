import { execFile } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { SFX, SFX_NAMES, sfxFile } from "../../src/video/social/sfx";

const SAMPLE_RATE = 44100;
const run = promisify(execFile);

async function main() {
  await mkdir("public/sfx", { recursive: true });
  for (const name of SFX_NAMES) {
    const { expression, seconds, filter } = SFX[name];
    const path = join("public", sfxFile(name));
    await run("ffmpeg", [
      "-v",
      "error",
      "-y",
      "-f",
      "lavfi",
      "-i",
      `aevalsrc='${expression}':d=${seconds}:s=${SAMPLE_RATE}`,
      "-af",
      filter,
      path,
    ]);
    console.log(`wrote ${path}`);
  }
}

await main();
