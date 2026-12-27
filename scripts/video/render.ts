import { execFile } from "node:child_process";
import { mkdir, stat, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import { CAPTION_CUES } from "../../src/video/intro/captions";
import { INTRO_FPS } from "../../src/video/intro/script";

const OUT_DIR = "public/video";
const VIDEO_FILE = `${OUT_DIR}/intro.mp4`;
const POSTER_FILE = `${OUT_DIR}/intro-poster.jpg`;
const CAPTIONS_FILE = `${OUT_DIR}/intro.ar.vtt`;
const POSTER_FRAME = 40;
const CRF = "23";
const SCALE = "1.5";
const WORKER_ASSET_LIMIT_BYTES = 25 * 1024 * 1024;
const NO_CAPTIONS = JSON.stringify({ captions: false });

const run = promisify(execFile);

function timestamp(frame: number): string {
  const totalMs = Math.round((frame / INTRO_FPS) * 1000);
  const hours = Math.floor(totalMs / 3_600_000);
  const minutes = Math.floor((totalMs % 3_600_000) / 60_000);
  const seconds = Math.floor((totalMs % 60_000) / 1000);
  const ms = totalMs % 1000;
  const pad = (value: number, width = 2) => String(value).padStart(width, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(ms, 3)}`;
}

function captionsVtt(): string {
  const cues = CAPTION_CUES.map(
    (cue) =>
      `${cue.id}\n${timestamp(cue.from)} --> ${timestamp(cue.to)}\n${cue.text}`,
  );
  return `WEBVTT\n\n${cues.join("\n\n")}\n`;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  if (process.argv.includes("--captions-only")) {
    await writeFile(CAPTIONS_FILE, captionsVtt());
    console.log(`wrote ${CAPTIONS_FILE}`);
    return;
  }
  await run(
    "bunx",
    [
      "remotion",
      "render",
      "intro",
      VIDEO_FILE,
      "--codec=h264",
      `--crf=${CRF}`,
      `--scale=${SCALE}`,
      `--props=${NO_CAPTIONS}`,
    ],
    { maxBuffer: 64 * 1024 * 1024 },
  );
  await run("bunx", [
    "remotion",
    "still",
    "intro",
    POSTER_FILE,
    `--frame=${POSTER_FRAME}`,
    "--image-format=jpeg",
    `--scale=${SCALE}`,
    `--props=${NO_CAPTIONS}`,
  ]);
  await writeFile(CAPTIONS_FILE, captionsVtt());
  const { size } = await stat(VIDEO_FILE);
  if (size > WORKER_ASSET_LIMIT_BYTES) {
    throw new Error(
      `${VIDEO_FILE} is ${size} bytes, over the 25 MiB Workers asset limit`,
    );
  }
  console.log(
    `wrote ${VIDEO_FILE} (${(size / 1024 / 1024).toFixed(1)} MiB), ${POSTER_FILE}, ${CAPTIONS_FILE}`,
  );
}

await main();
