import { interpolate, useCurrentFrame } from "remotion";
import { Tag } from "@/components/lesson-ui/primitives";
import { MESSAGES } from "@/lib/i18n/messages";
import { cn } from "@/lib/utils";
import { ease, Pop, VerdictBadge } from "./motion";

const WRONG_UNTIL = 0.26;
const MORPH_UNTIL = 0.36;
const TIP_STARTS = [0.42, 0.56, 0.7, 0.84] as const;
const TIP_POINTS = [
  [300, 128],
  [120, 230],
  [232, 222],
  [318, 388],
] as const;

function mix(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

function Figure({ straight }: { straight: number }) {
  const headX = mix(222, 160, straight);
  const headY = mix(168, 124, straight);
  const neckX = mix(208, 158, straight);
  const neckY = mix(190, 150, straight);
  const bendX = mix(132, 155, straight);
  const bendY = mix(232, 222, straight);
  const shoulderX = mix(192, 156, straight);
  const shoulderY = mix(212, 180, straight);
  const elbowX = mix(236, 204, straight);
  const elbowY = mix(262, 246, straight);
  return (
    <g
      fill="none"
      stroke="#3d4450"
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx={headX} cy={headY} r={25} fill="#ffffff" />
      <path d={`M${neckX} ${neckY} Q${bendX} ${bendY} 152 294`} />
      <path d={`M${shoulderX} ${shoulderY} ${elbowX} ${elbowY} 350 252`} />
      <path d="M152 296 262 300 266 404 296 404" />
      <path
        d={`M${headX + 24} ${headY - 4} 418 121`}
        stroke={straight > 0.5 ? "#3b82f6" : "#b42318"}
        strokeWidth={2.5}
        strokeDasharray="6 7"
      />
    </g>
  );
}

export function PostureScene({ frames }: { frames: number }) {
  const frame = useCurrentFrame();
  const at = (fraction: number) => Math.round(frames * fraction);
  const straight = ease(frame, at(WRONG_UNTIL), at(MORPH_UNTIL));
  const isRight = frame >= at(MORPH_UNTIL);
  const activeTip = TIP_STARTS.findLastIndex((start) => frame >= at(start));
  const shake =
    frame < at(WRONG_UNTIL)
      ? Math.sin(frame / 2.2) *
        interpolate(frame, [10, 30], [0, 4], { extrapolateRight: "clamp" })
      : 0;

  return (
    <div className="bg-stage flex size-full items-center justify-center gap-12 px-14 pb-20">
      <div className="flex w-[420px] shrink-0 flex-col gap-4">
        <span className="self-start">
          <Tag>قبل أن تبدأ</Tag>
        </span>
        <h2 className="text-[32px] leading-[1.35] font-extrabold">
          الجلسة الصحيحة
        </h2>
        <ol className="flex flex-col gap-2.5">
          {MESSAGES.ar.posture.tips.map(({ title }, index) => (
            <li
              key={title}
              className={cn(
                "border-line flex items-center gap-3 rounded-[14px] border bg-white px-4 py-3 text-lg transition-none",
                index > activeTip && "opacity-35",
                index === activeTip &&
                  "border-brand-deep scale-[1.04] font-bold shadow-md",
              )}
            >
              <span className="bg-brand-deep flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white">
                {index + 1}
              </span>
              {title}
            </li>
          ))}
        </ol>
      </div>
      <div className="relative">
        <div className="absolute -top-5 left-1/2 z-10 -translate-x-1/2">
          {isRight ? (
            <Pop key="right" delay={at(MORPH_UNTIL)}>
              <VerdictBadge verdict="right" label="صحيح" />
            </Pop>
          ) : (
            <Pop key="wrong" delay={8}>
              <VerdictBadge verdict="wrong" label="خطأ" />
            </Pop>
          )}
        </div>
        <svg
          role="img"
          aria-label="الجلسة الصحيحة أمام الحاسوب"
          viewBox="0 0 560 460"
          className={cn(
            "border-line w-[600px] rounded-3xl border-[3px] bg-white",
            isRight ? "border-ok" : "border-bad",
          )}
          style={{ transform: `translateX(${shake}px)` }}
        >
          <g
            fill="none"
            stroke="#9aa3ad"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M40 410H520" />
            <path d="M300 268H500M480 268V410M330 268V410" />
            <path d="M118 300H232M175 300V410M140 410H210M118 300V176" />
            <rect x={418} y={92} width={78} height={58} rx={8} />
            <path d="M457 150V268M436 268H478" />
            <path d="M352 262H404" />
          </g>
          <Figure straight={straight} />
          {TIP_POINTS.map(([cx, cy], index) => {
            const shown = index <= activeTip;
            const scale = shown
              ? interpolate(
                  frame,
                  [at(TIP_STARTS[index]), at(TIP_STARTS[index]) + 8],
                  [0, 1],
                  {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  },
                )
              : 0;
            return (
              <g
                key={`${cx}-${cy}`}
                transform={`translate(${cx} ${cy}) scale(${scale})`}
              >
                <circle r={17} fill="#1d4ed8" />
                <text
                  y={6}
                  fill="#ffffff"
                  fontSize={16}
                  fontWeight={800}
                  textAnchor="middle"
                >
                  {index + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
