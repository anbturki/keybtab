import { Check, X } from "lucide-react";
import type { ReactNode } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  goalReaches,
  HandsKeyboardView,
} from "@/components/keyboard/hands-keyboard-view";
import { centerOf, rectForCode } from "@/lib/keyboard/geometry";
import { FINGER_HOMES, type Reaches } from "@/lib/keyboard/hand-art";
import { type KeyStroke, strokeForChar } from "@/lib/keyboard/layout";
import type { FingerGroup } from "@/lib/keyboard/zones";
import { cn } from "@/lib/utils";

const FADE_FRAMES = 12;
const REACH_FRAMES = 7;
const RIPPLE_FRAMES = 14;
const BUMP_CODES = ["KeyF", "KeyJ"] as const;
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const VIDEO_FONT = "var(--font-sans, 'Noto Sans Arabic')";

export function ease(frame: number, from: number, to: number): number {
  return interpolate(frame, [from, to], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });
}

export function FadeIn({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const frame = useCurrentFrame();
  const progress = interpolate(frame - delay, [0, FADE_FRAMES], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div
      className="flex size-full flex-col"
      style={{
        opacity: progress,
        transform: `translateY(${(1 - progress) * 16}px)`,
      }}
    >
      {children}
    </div>
  );
}

export function Pop({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({
    frame: frame - delay,
    fps,
    config: { damping: 11, stiffness: 160 },
  });
  return (
    <div style={{ transform: `scale(${scale})`, opacity: Math.min(1, scale) }}>
      {children}
    </div>
  );
}

export interface CameraShot {
  at: number;
  scale: number;
  x: number;
  y: number;
}

export function Camera({
  shots,
  children,
}: {
  shots: readonly CameraShot[];
  children: ReactNode;
}) {
  const frame = useCurrentFrame();
  const frames = shots.map((shot) => shot.at);
  const pick = (key: "scale" | "x" | "y") =>
    shots.length < 2
      ? (shots[0]?.[key] ?? (key === "scale" ? 1 : 0))
      : interpolate(
          frame,
          frames,
          shots.map((shot) => shot[key]),
          { ...CLAMP, easing: Easing.inOut(Easing.cubic) },
        );
  return (
    <div
      className="size-full"
      style={{
        transform: `translate(${pick("x")}%, ${pick("y")}%) scale(${pick("scale")})`,
        transformOrigin: "50% 50%",
      }}
    >
      {children}
    </div>
  );
}

export const VERDICTS = ["right", "wrong"] as const;
export type Verdict = (typeof VERDICTS)[number];

export function VerdictBadge({
  verdict,
  label,
}: {
  verdict: Verdict;
  label: string;
}) {
  const Icon = verdict === "right" ? Check : X;
  return (
    <span
      className={cn(
        "flex items-center gap-2 rounded-full px-4 py-2 text-xl font-extrabold text-white shadow-lg",
        verdict === "right" ? "bg-ok" : "bg-bad",
      )}
    >
      <Icon className="size-6" strokeWidth={3.5} />
      {label}
    </span>
  );
}

export function strokesOf(text: string): (KeyStroke | undefined)[] {
  return Array.from(text).map((char) => strokeForChar(char));
}

function blend(from: Reaches, to: Reaches, amount: number): Reaches {
  const mixed = {} as Reaches;
  for (const { finger } of FINGER_HOMES) {
    mixed[finger] = {
      x: from[finger].x + (to[finger].x - from[finger].x) * amount,
      y: from[finger].y + (to[finger].y - from[finger].y) * amount,
    };
  }
  return mixed;
}

export function stepAt(frame: number, framesPerStep: number, count: number) {
  return Math.min(Math.max(Math.floor(frame / framesPerStep), 0), count - 1);
}

function Ripple({ code, age }: { code: string; age: number }) {
  if (age < 0 || age > RIPPLE_FRAMES) {
    return null;
  }
  const center = centerOf(code);
  const progress = age / RIPPLE_FRAMES;
  return (
    <circle
      cx={center.x}
      cy={center.y}
      r={14 + progress * 46}
      fill="none"
      stroke="#3b82f6"
      strokeWidth={5}
      opacity={0.7 * (1 - progress)}
    />
  );
}

function Bumps({ opacity }: { opacity: number }) {
  return (
    <g opacity={opacity}>
      {BUMP_CODES.map((code) => {
        const rect = rectForCode(code);
        if (rect === undefined) {
          return null;
        }
        const x = rect.x + rect.width / 2;
        const y = rect.y + rect.height - 12;
        return (
          <line
            key={code}
            x1={x - 10}
            x2={x + 10}
            y1={y}
            y2={y}
            stroke="#1d4ed8"
            strokeWidth={4}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

interface MovingKeyboardProps {
  targets: readonly (KeyStroke | undefined)[];
  framesPerStep: number;
  startFrame?: number;
  zones?: boolean;
  visibleZones?: ReadonlySet<FingerGroup>;
  showHands?: boolean;
  labeledCodes?: ReadonlySet<string>;
  ripple?: boolean;
  bumps?: number;
  reachFrames?: number;
}

const NO_LABELS: ReadonlySet<string> = new Set();

export function MovingKeyboard({
  targets,
  framesPerStep,
  startFrame = 0,
  zones = false,
  visibleZones,
  showHands = true,
  labeledCodes = NO_LABELS,
  ripple = false,
  bumps = 0,
  reachFrames = REACH_FRAMES,
}: MovingKeyboardProps) {
  const frame = useCurrentFrame() - startFrame;
  const index = frame < 0 ? -1 : stepAt(frame, framesPerStep, targets.length);
  const target = index < 0 ? undefined : targets[index];
  const previous = index < 1 ? undefined : targets[index - 1];
  const sinceStep = frame - Math.max(index, 0) * framesPerStep;
  const amount = interpolate(sinceStep, [0, reachFrames], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });
  const reaches = blend(goalReaches(previous), goalReaches(target), amount);
  const pressed = ripple && target !== undefined;
  return (
    <HandsKeyboardView
      target={target}
      reaches={reaches}
      labeledCodes={labeledCodes}
      showHands={showHands}
      zones={zones}
      visibleZones={visibleZones}
      className="size-full"
      overlay={
        <>
          {bumps > 0 ? <Bumps opacity={bumps} /> : null}
          {pressed ? (
            <Ripple code={target.key.code} age={sinceStep - reachFrames} />
          ) : null}
        </>
      }
    />
  );
}

export function Caption({ text }: { text: string }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = interpolate(frame, [0, fps / 3], [0, 1], CLAMP);
  return (
    <AbsoluteFill className="pointer-events-none items-center justify-end pb-6">
      <p
        dir="rtl"
        lang="ar"
        className="max-w-[1080px] rounded-2xl bg-[#1f2328]/85 px-6 py-3 text-center text-[22px] leading-relaxed text-white"
        style={{ opacity }}
      >
        {text}
      </p>
    </AbsoluteFill>
  );
}
