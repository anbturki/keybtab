import {
  Armchair,
  BookText,
  Check,
  Hand,
  Lock,
  Play,
  ScrollText,
  Search,
  Space,
  Timer,
} from "lucide-react";
import type { ComponentType } from "react";
import { BalloonIcon } from "@/components/games/balloon-icon";
import { displayChar } from "@/lib/lessons/display";
import type { Lesson, LessonKind } from "@/lib/lessons/types";
import { useLanguage, useMessages } from "@/lib/settings/store";
import { cn } from "@/lib/utils";

const KIND_ICONS: Record<
  Exclude<LessonKind, "learn">,
  ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  space: Space,
  review: Search,
  practice: Timer,
  summary: Timer,
  hand: Hand,
  words: BookText,
  sentences: ScrollText,
  test: Timer,
  posture: Armchair,
  play: BalloonIcon,
  video: Play,
};

const LABEL_LIMIT = 2;

export const TILE_STATES = ["done", "next", "open", "locked"] as const;
export type TileState = (typeof TILE_STATES)[number];

interface LessonTileFaceProps {
  lesson: Lesson;
  number: string;
  state: TileState;
}

function TileBadge({ state }: { state: TileState }) {
  const { home } = useMessages();
  if (state === "done") {
    return (
      <span className="bg-ok-text flex size-[22px] items-center justify-center rounded-full">
        <Check className="size-[13px] text-surface" strokeWidth={3.5} />
      </span>
    );
  }
  if (state === "locked") {
    return <Lock className="size-4 text-ink-lock" />;
  }
  if (state === "next") {
    return (
      <span className="bg-brand-deep rounded-full px-2.5 py-0.5 text-xs font-bold text-white">
        {home.next}
      </span>
    );
  }
  return null;
}

function TileGlyph({ lesson }: { lesson: Lesson }) {
  const { spaceKey } = useMessages();
  if (lesson.kind === "learn") {
    return (
      <span lang="ar" dir="rtl" className="text-[34px] leading-none font-bold">
        {lesson.newChars
          .slice(0, LABEL_LIMIT)
          .map((char) => displayChar(char, spaceKey))
          .join(" ")}
      </span>
    );
  }
  const Icon = KIND_ICONS[lesson.kind];
  return <Icon className="size-9" strokeWidth={1.8} />;
}

export function LessonTileFace({ lesson, number, state }: LessonTileFaceProps) {
  const language = useLanguage();
  const isNext = state === "next";
  return (
    <>
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "text-[15px] font-extrabold tabular-nums",
            isNext ? "text-brand-text" : "text-ink-number",
          )}
        >
          {number}
        </span>
        <TileBadge state={state} />
      </div>
      <div
        className={cn(
          "flex flex-1 items-center justify-center",
          isNext ? "text-brand-text" : "text-ink-soft",
        )}
      >
        <TileGlyph lesson={lesson} />
      </div>
      <span className="truncate text-center text-[13px] text-ink-tool">
        {lesson.title[language]}
      </span>
    </>
  );
}

export function tileClass(state: TileState): string {
  return cn(
    "relative flex h-[140px] flex-col gap-2 rounded-2xl bg-surface p-3.5 text-start transition-shadow hover:shadow-md",
    state === "next"
      ? "border-brand-deep border-2 shadow-[0_6px_18px_color-mix(in_srgb,var(--brand-deep)_14%,transparent)]"
      : "border-line border",
    state === "locked" && "opacity-60",
  );
}
