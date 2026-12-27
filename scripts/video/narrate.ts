import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { INTRO_SCENES, NARRATION } from "../../src/video/intro/script";

const MODEL_ID = "eleven_v4";
const LANGUAGE_CODE = "ar";
const OUTPUT_FORMAT = "mp3_44100_128";
const API_BASE = "https://api.elevenlabs.io/v1/text-to-speech";
const AUDIO_DIR = "public/narration/intro";
const TIMINGS_FILE = "src/video/intro/narration.json";
const VOICE_SETTINGS = {
  stability: 0.45,
  similarity_boost: 0.8,
  style: 0.2,
  speed: 0.95,
  use_speaker_boost: true,
};

interface Timing {
  seconds: number;
  file: string;
  hash: string;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === "") {
    throw new Error(`Set ${name} before running this script.`);
  }
  return value;
}

function hashOf(text: string, voiceId: string): string {
  return createHash("sha256")
    .update(`${MODEL_ID}|${voiceId}|${JSON.stringify(VOICE_SETTINGS)}|${text}`)
    .digest("hex")
    .slice(0, 16);
}

async function readTimings(): Promise<Record<string, Timing>> {
  try {
    return JSON.parse(await readFile(TIMINGS_FILE, "utf8"));
  } catch {
    return {};
  }
}

async function durationOf(path: string): Promise<number> {
  const { stdout } = await promisify(execFile)("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "default=noprint_wrappers=1:nokey=1",
    path,
  ]);
  const seconds = Number.parseFloat(stdout.trim());
  if (Number.isNaN(seconds)) {
    throw new Error(`ffprobe could not read ${path}`);
  }
  return Math.round(seconds * 100) / 100;
}

async function synthesize(
  text: string,
  apiKey: string,
  voiceId: string,
): Promise<ArrayBuffer> {
  const response = await fetch(
    `${API_BASE}/${voiceId}?output_format=${OUTPUT_FORMAT}`,
    {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        model_id: MODEL_ID,
        language_code: LANGUAGE_CODE,
        voice_settings: VOICE_SETTINGS,
      }),
    },
  );
  if (!response.ok) {
    throw new Error(`ElevenLabs ${response.status}: ${await response.text()}`);
  }
  return response.arrayBuffer();
}

async function main() {
  const apiKey = requireEnv("ELEVENLABS_API_KEY");
  const voiceId = requireEnv("ELEVENLABS_VOICE_ID");
  const force = process.argv.includes("--force");
  const previous = await readTimings();
  const timings: Record<string, Timing> = {};
  await mkdir(AUDIO_DIR, { recursive: true });

  for (const scene of INTRO_SCENES) {
    const text = NARRATION[scene];
    const hash = hashOf(text, voiceId);
    const file = `narration/intro/${scene}.mp3`;
    const kept = previous[scene];
    if (!force && kept?.hash === hash) {
      timings[scene] = kept;
      console.log(`skip ${scene} (unchanged)`);
      continue;
    }
    const audio = await synthesize(text, apiKey, voiceId);
    const path = join("public", file);
    await writeFile(path, new Uint8Array(audio));
    timings[scene] = { seconds: await durationOf(path), file, hash };
    console.log(`wrote ${path} (${timings[scene].seconds}s)`);
  }

  await writeFile(TIMINGS_FILE, `${JSON.stringify(timings, null, 2)}\n`);
}

await main();
