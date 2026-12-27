import { type KeyStroke, strokeForChar } from "@/lib/keyboard/layout";
import { GAME_BALLOONS } from "../intro/game-scene";
import type { SfxName } from "./sfx";

export const TYPE_FRAMES = 3;
const LINE_GAP_STEPS = 4;
const HOLD_STEPS = 14;
const TILE_STAGGER = 8;
const STEP_SOUND_DELAY = 2;

export const LISTING_IDS = [
  "home-row-01",
  "home-row-07",
  "top-row-01",
  "words-01",
  "sentences-01",
  "tests-01",
] as const;

export const LINE_TONES = ["ink", "bad", "soft"] as const;
export type LineTone = (typeof LINE_TONES)[number];

export const STORY_VIEWS = ["lines", "demo", "listing", "games"] as const;
export type StoryView = (typeof STORY_VIEWS)[number];

interface LineSpec {
  text: string;
  tone: LineTone;
  stepsPerChar?: number;
}

interface BeatSpec {
  view: StoryView;
  lines: readonly LineSpec[];
  extraSteps: number;
}

const STORY_BEATS: readonly BeatSpec[] = [
  {
    view: "lines",
    lines: [
      { text: "بكتب إنجليزي من غير ما أبص على الكيبورد.", tone: "ink" },
      { text: "لكن معرفش أعمل ده بالعربي.", tone: "bad" },
    ],
    extraSteps: 0,
  },
  {
    view: "lines",
    lines: [
      { text: "دورت على طريقة عربي أتعلم بيها.", tone: "ink" },
      { text: "ملقتش حاجة مناسبة.", tone: "soft" },
    ],
    extraSteps: 0,
  },
  {
    view: "lines",
    lines: [{ text: "فعملت حاجة سريعة بكلود.", tone: "ink" }],
    extraSteps: 0,
  },
  {
    view: "demo",
    lines: [{ text: "نبدأ بخطوة صغيرة", tone: "ink", stepsPerChar: 2 }],
    extraSteps: 0,
  },
  {
    view: "listing",
    lines: [
      { text: "دروس بالترتيب.", tone: "ink" },
      { text: "حروف، بعدين كلمات، بعدين جمل، واختبارات سرعة.", tone: "soft" },
    ],
    extraSteps: 24,
  },
  {
    view: "games",
    lines: [{ text: "وألعاب بين الدروس.", tone: "ink" }],
    extraSteps: 60,
  },
  {
    view: "lines",
    lines: [{ text: "اللينك في أول كومنت", tone: "ink" }],
    extraSteps: 0,
  },
];

export interface TimedLine {
  text: string;
  tone: LineTone;
  presses: readonly number[];
}

export interface TimedBeat {
  view: StoryView;
  from: number;
  frames: number;
  typedEnd: number;
  lines: readonly TimedLine[];
}

export interface SoundCue {
  name: SfxName;
  at: number;
  volume: number;
}

export interface StoryTimeline {
  beats: readonly TimedBeat[];
  targets: readonly (KeyStroke | undefined)[];
  sounds: readonly SoundCue[];
  frames: number;
}

function buildTimeline(): StoryTimeline {
  const targets: (KeyStroke | undefined)[] = [];
  const sounds: SoundCue[] = [];
  const beats: TimedBeat[] = [];
  const now = () => targets.length * TYPE_FRAMES;
  const wait = (steps: number) => {
    for (let step = 0; step < steps; step += 1) {
      targets.push(undefined);
    }
  };

  for (const spec of STORY_BEATS) {
    const from = now();
    const lines: TimedLine[] = [];
    spec.lines.forEach((line, lineIndex) => {
      if (lineIndex > 0) {
        wait(LINE_GAP_STEPS);
      }
      const presses: number[] = [];
      for (const char of Array.from(line.text)) {
        const press = now() + TYPE_FRAMES;
        targets.push(strokeForChar(char));
        presses.push(press - from);
        wait((line.stepsPerChar ?? 1) - 1);
      }
      lines.push({ text: line.text, tone: line.tone, presses });
      const isLastBeat = spec === STORY_BEATS[STORY_BEATS.length - 1];
      if (line.tone !== "bad" && !isLastBeat) {
        sounds.push({
          name: "step",
          at: now() + STEP_SOUND_DELAY,
          volume: 0.8,
        });
      }
    });
    const typedEnd = now();
    if (spec.lines.some((line) => line.tone === "bad")) {
      sounds.push({ name: "wrong", at: typedEnd + 4, volume: 0.6 });
    }
    if (spec.view === "listing") {
      for (let tile = 0; tile < LISTING_IDS.length; tile += 1) {
        sounds.push({
          name: "pop",
          at: typedEnd + tile * TILE_STAGGER + 2,
          volume: 0.5,
        });
      }
    }
    wait(HOLD_STEPS + spec.extraSteps);
    if (spec.view === "games") {
      for (const balloon of GAME_BALLOONS) {
        if (balloon.popAt !== undefined) {
          const pop = typedEnd + balloon.popAt;
          const pressStep = Math.floor(pop / TYPE_FRAMES);
          for (const step of [pressStep - 1, pressStep]) {
            targets[step] = strokeForChar(balloon.char);
          }
          sounds.push({ name: "balloon", at: pop, volume: 0.7 });
        }
      }
    }
    beats.push({
      view: spec.view,
      from,
      frames: now() - from,
      typedEnd: typedEnd - from,
      lines,
    });
  }

  const last = beats[beats.length - 1];
  sounds.push({
    name: "chime",
    at: last.from + last.typedEnd + 2,
    volume: 0.6,
  });
  return { beats, targets, sounds, frames: now() };
}

export const STORY_TIMELINE = buildTimeline();
export const STORY_TILE_STAGGER = TILE_STAGGER;
