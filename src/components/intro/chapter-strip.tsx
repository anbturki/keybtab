import type { IntroVideo } from "@/lib/settings/schema";
import { useMessages } from "@/lib/settings/store";
import { cn } from "@/lib/utils";

interface ChapterStripProps {
  chapters: IntroVideo["chapters"];
  seconds: number;
  onSelect: (seconds: number) => void;
}

export function ChapterStrip({
  chapters,
  seconds,
  onSelect,
}: ChapterStripProps) {
  const { intro } = useMessages();
  const current = chapters.findLastIndex(
    (chapter) => seconds >= chapter.seconds,
  );
  return (
    <nav
      aria-label={intro.chapters}
      className="flex shrink-0 flex-wrap justify-center gap-2"
    >
      {chapters.map((chapter, index) => (
        <button
          key={chapter.seconds}
          type="button"
          aria-current={index === current ? "step" : undefined}
          onClick={() => onSelect(chapter.seconds)}
          className={cn(
            "flex h-9 items-center gap-2 rounded-full px-3.5 text-sm font-semibold transition-colors",
            index === current
              ? "bg-ink text-surface"
              : "border-line bg-surface text-ink-chip hover:bg-chip border",
          )}
        >
          <span className="tabular-nums opacity-60">{index + 1}</span>
          {chapter.title}
        </button>
      ))}
    </nav>
  );
}
