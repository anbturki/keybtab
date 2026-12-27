import type { ReactNode } from "react";
import { Tag } from "@/components/lesson-ui/primitives";
import {
  FINGER_GROUPS,
  type FingerGroup,
  GROUP_ZONES,
} from "@/lib/keyboard/zones";
import { useMessages } from "@/lib/settings/store";
import { cn } from "@/lib/utils";

interface HandZonesProps {
  keyboard: ReactNode;
  action: ReactNode;
  activeGroup?: FingerGroup;
}

export function HandZones({ keyboard, action, activeGroup }: HandZonesProps) {
  const { zones } = useMessages();
  return (
    <div className="flex size-full min-h-0 flex-col items-center gap-8 overflow-auto px-5 py-6 lg:flex-row lg:justify-center lg:gap-12 lg:px-12">
      <div className="flex w-full max-w-[460px] shrink-0 lg:w-[340px] flex-col gap-[18px]">
        <span className="self-start">
          <Tag>{zones.tag}</Tag>
        </span>
        <h2 className="text-3xl leading-[1.35] font-extrabold">
          {zones.title}
        </h2>
        <p className="text-ink-soft text-base leading-[1.8]">
          {zones.placeOn} <b className="text-ink">ب</b> {zones.and}
          <b className="text-ink">ت</b>
          {zones.bumps}
        </p>
        <ul className="grid grid-cols-2 gap-2.5">
          {FINGER_GROUPS.map((group) => {
            const zone = GROUP_ZONES[group];
            return (
              <li
                key={group}
                className={cn(
                  "border-line flex items-center gap-2.5 rounded-xl border bg-surface px-3 py-2.5 text-[15px] transition-transform",
                  group === activeGroup &&
                    "border-brand-deep scale-105 font-bold shadow-md",
                )}
              >
                <span
                  className="block size-[18px] rounded-md border-[1.5px]"
                  style={{ background: zone.fill, borderColor: zone.line }}
                />
                {zones.fingers[group]}
              </li>
            );
          })}
        </ul>
        <span className="self-start">{action}</span>
      </div>
      <div className="flex w-full max-w-[760px] items-center lg:h-full lg:min-h-0 lg:flex-1">
        {keyboard}
      </div>
    </div>
  );
}

export function PostureTips({ action }: { action: ReactNode }) {
  const { posture } = useMessages();
  return (
    <div className="flex size-full min-h-0 flex-col items-center gap-8 overflow-auto px-5 py-6 lg:flex-row lg:justify-center lg:gap-14 lg:px-16">
      <div className="flex w-full max-w-[460px] shrink-0 lg:w-[420px] flex-col gap-[18px]">
        <span className="self-start">
          <Tag>{posture.tag}</Tag>
        </span>
        <h2 className="text-3xl leading-[1.35] font-extrabold">
          {posture.title}
        </h2>
        <ol className="flex flex-col gap-2.5">
          {posture.tips.map(({ title, detail }, index) => (
            <li
              key={title}
              className="border-line flex items-start gap-3 rounded-[14px] border bg-surface px-4 py-3.5"
            >
              <span className="bg-brand-deep flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white">
                {index + 1}
              </span>
              <span className="flex flex-col gap-0.5">
                <b className="text-base">{title}</b>
                <span className="text-ink-soft text-sm">{detail}</span>
              </span>
            </li>
          ))}
        </ol>
        <span className="self-start">{action}</span>
      </div>
      <PostureFigure />
    </div>
  );
}

function PostureFigure() {
  const { posture } = useMessages();
  return (
    <svg
      role="img"
      aria-label={posture.drawing}
      viewBox="0 0 560 460"
      className="border-line h-auto max-h-full w-full max-w-[560px] min-w-0 shrink rounded-3xl max-lg:max-h-none max-lg:shrink-0 border bg-surface"
    >
      <g
        fill="none"
        stroke="var(--ink-lock)"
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
      <g
        fill="none"
        stroke="var(--ink-prompt)"
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx={160} cy={124} r={25} fill="var(--surface)" />
        <path d="M158 150 152 294" />
        <path d="M156 180 204 246 350 252" />
        <path d="M152 296 262 300 266 404 296 404" />
      </g>
      <path
        d="M186 120 418 121"
        fill="none"
        stroke="var(--brand)"
        strokeWidth={2.5}
        strokeDasharray="6 7"
      />
      <g fontSize={14} fontWeight={800} textAnchor="middle">
        {[
          [300, 128],
          [120, 230],
          [232, 222],
          [318, 388],
        ].map(([cx, cy], index) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r={15} fill="var(--brand-deep)" />
            <text x={cx} y={cy + 5} fill="#ffffff">
              {index + 1}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}
