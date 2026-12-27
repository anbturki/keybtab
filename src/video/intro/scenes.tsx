import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { ContinueCard } from "@/components/home/home-parts";
import { HandZones } from "@/components/lesson-ui/explainers";
import { LessonBar, LessonFrame } from "@/components/lesson-ui/lesson-frame";
import {
  Keycap,
  StatsChip,
  Tag,
  typingStats,
} from "@/components/lesson-ui/primitives";
import { TypedText } from "@/components/lesson-ui/typed-text";
import { Button } from "@/components/ui/button";
import { Glyph } from "@/lib/brand/brand-art";
import { BRAND_GLYPHS } from "@/lib/brand/glyph-paths";
import { MESSAGES } from "@/lib/i18n/messages";
import {
  centerOf,
  KEYBOARD_WIDTH,
  type Point,
  SCENE_HEIGHT,
} from "@/lib/keyboard/geometry";
import { ARABIC_101_KEYS } from "@/lib/keyboard/layout";
import { FINGER_GROUPS, type FingerGroup } from "@/lib/keyboard/zones";
import { TEACHES } from "@/lib/site/page-head";
import {
  Camera,
  type CameraShot,
  ease,
  FadeIn,
  MovingKeyboard,
  Pop,
  strokesOf,
  VerdictBadge,
} from "./motion";
import { INTRO_HEIGHT, INTRO_WIDTH } from "./script";

export interface SceneProps {
  frames: number;
}

const ALL_CODES: ReadonlySet<string> = new Set(
  ARABIC_101_KEYS.map((keyDef) => keyDef.code),
);
const BUTTON_CLASS = "h-[50px] rounded-xl text-base font-bold";

const STAGE_BOX = { x: 190, y: 120, width: 900 } as const;
const STAGE_SCALE = STAGE_BOX.width / KEYBOARD_WIDTH;

function stagePoint(point: Point): Point {
  return {
    x: STAGE_BOX.x + point.x * STAGE_SCALE,
    y: STAGE_BOX.y + point.y * STAGE_SCALE,
  };
}

function focusOn(point: Point, scale: number, at: number): CameraShot {
  return {
    at,
    scale,
    x: (-(point.x - INTRO_WIDTH / 2) * scale * 100) / INTRO_WIDTH,
    y: (-(point.y - INTRO_HEIGHT / 2) * scale * 100) / INTRO_HEIGHT,
  };
}

function wide(at: number): CameraShot {
  return { at, scale: 1, x: 0, y: 0 };
}

function KeyboardStage({
  title,
  tag,
  children,
}: {
  title: ReactNode;
  tag: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-stage relative size-full">
      <div className="absolute inset-x-0 top-6 flex flex-col items-center gap-3">
        <Tag>{tag}</Tag>
        <p className="text-[30px] text-[#3d4450]">{title}</p>
      </div>
      <div
        className="absolute"
        style={{
          left: STAGE_BOX.x,
          top: STAGE_BOX.y,
          width: STAGE_BOX.width,
          height: SCENE_HEIGHT * STAGE_SCALE,
        }}
      >
        {children}
      </div>
    </div>
  );
}

const WELCOME_LETTERS = ["ك", "ي", "ب", "ت", "ا", "ب"] as const;

export function WelcomeScene() {
  const frame = useCurrentFrame();
  const textIn = ease(frame, 14, 32);
  return (
    <div className="bg-page flex size-full flex-col items-center justify-center gap-7 pb-20">
      <Pop>
        <Glyph glyph={BRAND_GLYPHS.name} width={460} color="#1d4ed8" />
      </Pop>
      <div
        style={{
          opacity: textIn,
          transform: `translateY(${(1 - textIn) * 20}px)`,
        }}
      >
        <p className="text-ink-soft text-[28px]">{TEACHES.ar}</p>
      </div>
      <div className="flex gap-3">
        {WELCOME_LETTERS.map((letter, index) => (
          <Pop key={`${letter}-${index + 1}`} delay={40 + index * 5}>
            <Keycap size="md">{letter}</Keycap>
          </Pop>
        ))}
      </div>
    </div>
  );
}

const ZONE_STARTS = [0.2, 0.33, 0.46, 0.6, 0.78] as const;

export function ZonesScene({ frames }: SceneProps) {
  const frame = useCurrentFrame();
  const revealed = FINGER_GROUPS.filter(
    (_, index) => frame >= frames * ZONE_STARTS[index],
  );
  const visible: ReadonlySet<FingerGroup> = new Set(revealed);
  const active: FingerGroup | undefined = revealed[revealed.length - 1];
  return (
    <LessonFrame header={<LessonBar number="01" title="الأصابع والمفاتيح" />}>
      <FadeIn>
        <HandZones
          action={null}
          activeGroup={active}
          keyboard={
            <MovingKeyboard
              targets={[undefined]}
              framesPerStep={1}
              zones
              visibleZones={visible}
              showHands={false}
              labeledCodes={ALL_CODES}
            />
          }
        />
      </FadeIn>
    </LessonFrame>
  );
}

export function HomeRowScene({ frames }: SceneProps) {
  const frame = useCurrentFrame();
  const at = (fraction: number) => Math.round(frames * fraction);
  const left = stagePoint(centerOf("KeyF"));
  const right = stagePoint(centerOf("KeyJ"));
  const shots = [
    wide(at(0.06)),
    focusOn(left, 2.1, at(0.2)),
    focusOn(left, 2.1, at(0.34)),
    focusOn(right, 2.1, at(0.46)),
    focusOn(right, 2.1, at(0.56)),
    focusOn({ x: (left.x + right.x) / 2, y: left.y }, 1.6, at(0.66)),
    focusOn({ x: (left.x + right.x) / 2, y: left.y }, 1.6, at(0.8)),
    wide(at(0.92)),
  ];
  const step = Math.round(frames * 0.25);
  return (
    <Camera shots={shots}>
      <KeyboardStage
        tag="الصف الأوسط"
        title={
          <>
            السبابة اليسرى على <b className="text-brand-deep">ب</b> واليمنى على{" "}
            <b className="text-brand-deep">ت</b>
          </>
        }
      >
        <MovingKeyboard
          targets={[undefined, ...strokesOf("بت"), undefined]}
          framesPerStep={step}
          startFrame={at(0.02)}
          bumps={ease(frame, at(0.56), at(0.62))}
        />
      </KeyboardStage>
    </Camera>
  );
}

export function ReachScene({ frames }: SceneProps) {
  const letters = "سقرن";
  const step = Math.floor((frames - 20) / (letters.length + 1));
  return (
    <KeyboardStage tag="إصبع واحد يتحرك" title="ثم يعود إلى مكانه">
      <MovingKeyboard
        targets={[...strokesOf(letters), undefined]}
        framesPerStep={step}
        startFrame={10}
        labeledCodes={ALL_CODES}
        ripple
      />
    </KeyboardStage>
  );
}

const SAMPLE = "بيت كتاب قلم";
const PER_CHAR = 6;
const MISTAKE_AT = 5;
const MISTAKE_HOLD = 22;

function typedIndex(frame: number): number {
  const beforeMistake = MISTAKE_AT * PER_CHAR;
  if (frame < beforeMistake) {
    return Math.floor(frame / PER_CHAR);
  }
  if (frame < beforeMistake + MISTAKE_HOLD) {
    return MISTAKE_AT;
  }
  const after = Math.floor((frame - beforeMistake - MISTAKE_HOLD) / PER_CHAR);
  return Math.min(MISTAKE_AT + after, Array.from(SAMPLE).length);
}

export function TypingScene({ frames }: SceneProps) {
  const frame = useCurrentFrame();
  const mistakeStart = MISTAKE_AT * PER_CHAR;
  const isWrong = frame >= mistakeStart && frame < mistakeStart + MISTAKE_HOLD;
  const shake = isWrong ? Math.sin((frame - mistakeStart) * 1.6) * 8 : 0;
  const index = typedIndex(frame);
  const done = index >= Array.from(SAMPLE).length;
  const wpm = Math.round(interpolate(index, [0, 12], [0, 21]));
  const accuracy = frame >= mistakeStart ? 92 : 100;
  const chip = { x: 160, y: 98 };
  const shots = [
    wide(Math.round(frames * 0.62)),
    focusOn(chip, 2.4, Math.round(frames * 0.74)),
    focusOn(chip, 2.4, Math.round(frames * 0.9)),
    wide(frames),
  ];
  const targets = strokesOf(SAMPLE);
  const target = done ? undefined : targets[index];
  return (
    <Camera shots={shots}>
      <LessonFrame header={<LessonBar number="12" title="كلمات" />}>
        <div className="relative flex size-full flex-col items-center gap-2 pt-12">
          <StatsChip
            stats={typingStats({ wpm, accuracy }, MESSAGES.ar.stats)}
          />
          <div className="flex h-12 items-center">
            {isWrong ? (
              <Pop key="wrong" delay={mistakeStart}>
                <VerdictBadge verdict="wrong" label="خطأ" />
              </Pop>
            ) : null}
            {frame >= mistakeStart + MISTAKE_HOLD && !done ? (
              <Pop key="right" delay={mistakeStart + MISTAKE_HOLD}>
                <VerdictBadge verdict="right" label="صحيح" />
              </Pop>
            ) : null}
          </div>
          <div
            style={{ transform: `translateX(${shake}px)` }}
            className="w-full"
          >
            <TypedText text={SAMPLE} index={index} hasError={isWrong} />
          </div>
          <div className="flex min-h-0 w-full max-w-[1004px] flex-1 justify-center pb-10">
            <MovingKeyboard
              targets={[target]}
              framesPerStep={1}
              labeledCodes={ALL_CODES}
            />
          </div>
        </div>
      </LessonFrame>
    </Camera>
  );
}

export function OutroScene() {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.max(0, Math.sin((frame - 20) / 5)) * 0.06;
  return (
    <div className="bg-page flex size-full items-center justify-center px-24 pb-20">
      <Pop>
        <div className="w-[860px] scale-125">
          <ContinueCard
            eyebrow="ابدأ من هنا"
            title="مفتاحا ب و ت"
            meta="الدرس 02 · الصف الأوسط"
            keys={["ب", "ت"]}
            actions={
              <div style={{ transform: `scale(${pulse})` }}>
                <Button className={BUTTON_CLASS}>ابدأ الدرس</Button>
              </div>
            }
          />
        </div>
      </Pop>
    </div>
  );
}
