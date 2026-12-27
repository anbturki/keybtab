import type { ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { cn } from "@/lib/utils";
import { VIDEO_FONT } from "../intro/motion";

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;
export const REEL_WIDTH = 1080;
export const REEL_HEIGHT = 1920;
export const SOCIAL_FPS = 30;

export function Canvas({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <AbsoluteFill
      dir="rtl"
      lang="ar"
      className={cn("bg-page text-ink", className)}
      style={{ fontFamily: VIDEO_FONT }}
    >
      {children}
    </AbsoluteFill>
  );
}

export function CardFooter({ page, total }: { page: number; total: number }) {
  return (
    <div className="absolute inset-x-20 bottom-16 flex items-center justify-end">
      <span
        dir="ltr"
        className="text-ink-faint text-[28px] font-bold tabular-nums"
      >
        {page} / {total}
      </span>
    </div>
  );
}
