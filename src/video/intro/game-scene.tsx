import { interpolate, useCurrentFrame } from "remotion";
import { BalloonShape } from "@/components/games/balloon";
import { LessonBar, LessonFrame } from "@/components/lesson-ui/lesson-frame";
import { Keycap } from "@/components/lesson-ui/primitives";
import { BALLOON_COLORS } from "@/lib/games/balloons";
import { Pop } from "./motion";

interface ScriptedBalloon {
  char: string;
  lane: number;
  spawn: number;
  popAt: number | undefined;
}

const RISE_PER_FRAME = 1;
const START_Y = 112;
const POP_FRAMES = 9;

export const GAME_BALLOONS: readonly ScriptedBalloon[] = [
  { char: "ب", lane: 18, spawn: 0, popAt: 46 },
  { char: "ت", lane: 70, spawn: 12, popAt: 70 },
  { char: "ي", lane: 42, spawn: 30, popAt: 96 },
  { char: "ن", lane: 86, spawn: 48, popAt: 122 },
  { char: "ب", lane: 30, spawn: 70, popAt: 146 },
  { char: "ت", lane: 58, spawn: 92, popAt: 168 },
  { char: "ي", lane: 12, spawn: 116, popAt: undefined },
];

function lastPopped(frame: number): ScriptedBalloon | undefined {
  return GAME_BALLOONS.filter(
    (balloon) => balloon.popAt !== undefined && frame >= balloon.popAt,
  ).at(-1);
}

function BalloonAt({
  balloon,
  index,
  frame,
}: {
  balloon: ScriptedBalloon;
  index: number;
  frame: number;
}) {
  const age = frame - balloon.spawn;
  if (age < 0) {
    return null;
  }
  const sincePop = balloon.popAt === undefined ? -1 : frame - balloon.popAt;
  if (sincePop > POP_FRAMES) {
    return null;
  }
  const popping = sincePop >= 0;
  const y = START_Y - age * RISE_PER_FRAME;
  const scale = popping ? 1 + sincePop * 0.08 : 1;
  const opacity = popping ? 1 - sincePop / POP_FRAMES : 1;
  return (
    <div
      className="absolute h-[132px] w-[86px]"
      style={{
        left: `${balloon.lane}%`,
        top: `${y}%`,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity,
      }}
    >
      <BalloonShape
        color={BALLOON_COLORS[index % BALLOON_COLORS.length]}
        char={balloon.char}
      />
    </div>
  );
}

export function GameScene() {
  const frame = useCurrentFrame();
  const popped = GAME_BALLOONS.filter(
    (balloon) => balloon.popAt !== undefined && frame >= balloon.popAt,
  ).length;
  const typed = lastPopped(frame);
  const zoom = interpolate(frame, [0, 200], [1, 1.06], {
    extrapolateRight: "clamp",
  });
  return (
    <LessonFrame header={<LessonBar number="08" title="لعبة: ب ت ي ن" />}>
      <div
        className="relative size-full overflow-hidden bg-[#e3f2fa]"
        style={{ transform: `scale(${zoom})` }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 1280 656"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
        >
          <g fill="#ffffff" opacity={0.9}>
            <ellipse cx={190} cy={120} rx={90} ry={26} />
            <ellipse cx={240} cy={100} rx={56} ry={30} />
            <ellipse cx={980} cy={170} rx={110} ry={28} />
            <ellipse cx={1030} cy={146} rx={62} ry={34} />
          </g>
          <path
            d="M0 600C200 572 380 588 640 578S1080 564 1280 588V656H0Z"
            fill="#cfe8c6"
          />
        </svg>
        {GAME_BALLOONS.map((balloon, index) => (
          <BalloonAt
            key={`${balloon.char}-${balloon.spawn}`}
            balloon={balloon}
            index={index}
            frame={frame}
          />
        ))}
        <div className="absolute inset-x-7 top-[18px] flex items-center justify-between">
          <span className="flex h-11 items-center gap-2 rounded-full bg-white px-4 text-base font-bold">
            فجّرت
            <b className="text-brand-deep text-xl tabular-nums">{popped}</b>
            من {GAME_BALLOONS.length}
          </span>
          <div className="flex h-11 items-center gap-3 rounded-full bg-white px-4 text-base font-bold">
            كتبت
            {typed === undefined ? (
              <span className="text-ink-faint">...</span>
            ) : (
              <Pop key={typed.popAt} delay={typed.popAt}>
                <Keycap size="sm">{typed.char}</Keycap>
              </Pop>
            )}
          </div>
        </div>
      </div>
    </LessonFrame>
  );
}
