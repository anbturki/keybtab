import type { ReactNode } from "react";
import { Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { typingStats } from "@/components/lesson-ui/primitives";
import { TypedText } from "@/components/lesson-ui/typed-text";
import { MESSAGES } from "@/lib/i18n/messages";
import { ARABIC_101_KEYS } from "@/lib/keyboard/layout";
import { cn } from "@/lib/utils";
import { GameScene } from "../intro/game-scene";
import { MovingKeyboard } from "../intro/motion";
import { LessonTiles } from "./lesson-tiles";
import { Canvas } from "./parts";
import { sfxFile } from "./sfx";
import {
  LISTING_IDS,
  type LineTone,
  STORY_TILE_STAGGER,
  STORY_TIMELINE,
  type StoryView,
  type TimedBeat,
  type TimedLine,
  TYPE_FRAMES,
} from "./story-timeline";

export const STORY_REEL_FRAMES = STORY_TIMELINE.frames;

const ALL_CODES: ReadonlySet<string> = new Set(
  ARABIC_101_KEYS.map((keyDef) => keyDef.code),
);
const CARET_BLINK_FRAMES = 16;
const FRAMES_PER_MINUTE = 30 * 60;
const CHARS_PER_WORD = 5;

const TONE_CLASS: Record<LineTone, string> = {
  ink: "text-[88px] leading-[1.25] font-extrabold",
  bad: "text-bad text-[96px] leading-[1.25] font-extrabold",
  soft: "text-ink-faint text-[60px] leading-[1.4] font-bold",
};

function typedCount(line: TimedLine, frame: number): number {
  return line.presses.filter((press) => press <= frame).length;
}

function isTyping(line: TimedLine, frame: number): boolean {
  const first = line.presses[0];
  const last = line.presses[line.presses.length - 1];
  return frame >= first - TYPE_FRAMES && frame <= last;
}

function Caret({ frame }: { frame: number }) {
  const visible = Math.floor(frame / CARET_BLINK_FRAMES) % 2 === 0;
  return (
    <span
      className="bg-brand ms-1 inline-block h-[0.9em] w-[0.07em] align-middle"
      style={{ opacity: visible ? 1 : 0 }}
    />
  );
}

function TypedLine({
  line,
  frame,
  caret,
}: {
  line: TimedLine;
  frame: number;
  caret: boolean;
}) {
  const count = typedCount(line, frame);
  if (count === 0 && !caret) {
    return null;
  }
  const typed = Array.from(line.text).slice(0, count).join("");
  return (
    <p className={cn("grid", TONE_CLASS[line.tone])}>
      <span className="invisible col-start-1 row-start-1">{line.text}</span>
      <span className="col-start-1 row-start-1">
        {typed}
        {caret ? <Caret frame={frame} /> : null}
      </span>
    </p>
  );
}

function caretLine(beat: TimedBeat, frame: number): number {
  const typing = beat.lines.findIndex((line) => isTyping(line, frame));
  if (typing >= 0) {
    return typing;
  }
  const started = beat.lines.filter((line) => frame >= line.presses[0]);
  return Math.max(started.length - 1, 0);
}

function Lines({ beat }: { beat: TimedBeat }) {
  const frame = useCurrentFrame();
  const active = caretLine(beat, frame);
  return (
    <>
      {beat.lines.map((line, index) => (
        <TypedLine
          key={line.text}
          line={line}
          frame={frame}
          caret={index === active}
        />
      ))}
    </>
  );
}

function TextColumn({ children }: { children: ReactNode }) {
  return (
    <div className="flex size-full flex-col justify-center gap-10 px-20 pb-[560px]">
      {children}
    </div>
  );
}

function DemoView({ beat }: { beat: TimedBeat }) {
  const frame = useCurrentFrame();
  const line = beat.lines[0];
  const index = typedCount(line, frame);
  const elapsed = Math.max(frame - line.presses[0], 1);
  const wpm = Math.round(
    (index / CHARS_PER_WORD) * (FRAMES_PER_MINUTE / elapsed),
  );
  return (
    <div className="flex size-full flex-col items-center gap-12 px-12 pt-48">
      <span className="bg-brand-wash text-brand-deep rounded-full px-9 py-3 text-[40px] font-bold">
        إيد بتوريك كل حرف
      </span>
      <dl className="border-line flex items-center gap-10 rounded-full border-2 bg-white px-10 py-4 text-[38px]">
        {typingStats(
          { wpm: index === 0 ? 0 : wpm, accuracy: 100 },
          MESSAGES.ar.stats,
        ).map((stat) => (
          <div key={stat.label} className="flex items-baseline gap-3">
            <dt className="text-ink-soft">{stat.label}</dt>
            <dd className="font-extrabold tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>
      <TypedText
        text={line.text}
        index={index}
        hasError={false}
        size="poster"
      />
    </div>
  );
}

function ListingView({ beat }: { beat: TimedBeat }) {
  return (
    <TextColumn>
      <Lines beat={beat} />
      <div className="pt-16">
        <Sequence from={beat.typedEnd} layout="none">
          <LessonTiles ids={LISTING_IDS} stagger={STORY_TILE_STAGGER} />
        </Sequence>
      </div>
    </TextColumn>
  );
}

function GamesView({ beat }: { beat: TimedBeat }) {
  return (
    <TextColumn>
      <Lines beat={beat} />
      <div className="border-line h-[620px] overflow-hidden rounded-[40px] border-2 bg-[#e3f2fa]">
        <Sequence from={beat.typedEnd} layout="none">
          <GameScene />
        </Sequence>
      </div>
    </TextColumn>
  );
}

const VIEWS: Record<StoryView, (props: { beat: TimedBeat }) => ReactNode> = {
  lines: ({ beat }) => (
    <TextColumn>
      <Lines beat={beat} />
    </TextColumn>
  ),
  demo: DemoView,
  listing: ListingView,
  games: GamesView,
};

function Sounds() {
  return (
    <>
      {STORY_TIMELINE.sounds.map((cue, index) => (
        <Sequence
          key={`${cue.name}-${cue.at}-${index + 1}`}
          from={cue.at}
          layout="none"
        >
          <Audio src={staticFile(sfxFile(cue.name))} volume={cue.volume} />
        </Sequence>
      ))}
    </>
  );
}

export function StoryReel() {
  return (
    <Canvas>
      {STORY_TIMELINE.beats.map((beat) => {
        const View = VIEWS[beat.view];
        return (
          <Sequence
            key={beat.from}
            from={beat.from}
            durationInFrames={beat.frames}
          >
            <View beat={beat} />
          </Sequence>
        );
      })}
      <div className="absolute inset-x-6 bottom-24">
        <MovingKeyboard
          targets={STORY_TIMELINE.targets}
          framesPerStep={TYPE_FRAMES}
          reachFrames={TYPE_FRAMES}
          labeledCodes={ALL_CODES}
          ripple
        />
      </div>
      <Sounds />
    </Canvas>
  );
}
