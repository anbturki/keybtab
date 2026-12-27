"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useMessages } from "@/lib/settings/store";
import { cn } from "@/lib/utils";

export interface StageChip {
  id: string;
  title: string;
}

interface StageChipsProps {
  stages: readonly StageChip[];
  activeId: string | undefined;
}

const SCROLL_SHARE = 0.7;
const EDGE_TOLERANCE = 2;

interface Overflow {
  start: boolean;
  end: boolean;
}

function overflowOf(row: HTMLElement): Overflow {
  const travelled = Math.abs(row.scrollLeft);
  return {
    start: travelled > EDGE_TOLERANCE,
    end: travelled + row.clientWidth < row.scrollWidth - EDGE_TOLERANCE,
  };
}

export function StageChips({ stages, activeId }: StageChipsProps) {
  const { home } = useMessages();
  const rowRef = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState<Overflow>({
    start: false,
    end: false,
  });

  const measure = useCallback(() => {
    if (rowRef.current !== null) {
      setOverflow(overflowOf(rowRef.current));
    }
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    if (row === null) {
      return;
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
  }, [measure]);

  function page(direction: "start" | "end") {
    const row = rowRef.current;
    if (row === null) {
      return;
    }
    const isRtl = getComputedStyle(row).direction === "rtl";
    const towardEnd = direction === "end" ? 1 : -1;
    const sign = isRtl ? -towardEnd : towardEnd;
    row.scrollBy({
      left: sign * row.clientWidth * SCROLL_SHARE,
      behavior: "smooth",
    });
  }

  return (
    <nav aria-label={home.stages} className="relative flex items-center">
      <div
        ref={rowRef}
        onScroll={measure}
        className={cn(
          "flex min-w-0 flex-1 gap-2 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          overflow.start &&
            overflow.end &&
            "[mask-image:linear-gradient(to_left,transparent,black_48px,black_calc(100%-48px),transparent)]",
          overflow.start &&
            !overflow.end &&
            "ltr:[mask-image:linear-gradient(to_right,transparent,black_48px)] rtl:[mask-image:linear-gradient(to_left,transparent,black_48px)]",
          !overflow.start &&
            overflow.end &&
            "ltr:[mask-image:linear-gradient(to_left,transparent,black_48px)] rtl:[mask-image:linear-gradient(to_right,transparent,black_48px)]",
        )}
      >
        {stages.map((stage) => (
          <a
            key={stage.id}
            href={`#${stage.id}`}
            className={cn(
              "inline-flex h-10 flex-none items-center rounded-full px-4 text-sm font-semibold whitespace-nowrap",
              stage.id === activeId
                ? "bg-ink text-surface"
                : "border-line border bg-surface text-ink-chip",
            )}
          >
            {stage.title}
          </a>
        ))}
      </div>
      {overflow.start ? (
        <Button
          variant="outline"
          size="icon"
          aria-label={home.previousStages}
          className="absolute start-0 size-9 rounded-full bg-surface shadow-sm"
          onClick={() => page("start")}
        >
          <ChevronRight className="size-5 ltr:-scale-x-100" />
        </Button>
      ) : null}
      {overflow.end ? (
        <Button
          variant="outline"
          size="icon"
          aria-label={home.nextStages}
          className="absolute end-0 size-9 rounded-full bg-surface shadow-sm"
          onClick={() => page("end")}
        >
          <ChevronLeft className="size-5 ltr:-scale-x-100" />
        </Button>
      ) : null}
    </nav>
  );
}
