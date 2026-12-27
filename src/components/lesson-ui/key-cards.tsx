import { Check } from "lucide-react";
import { displayChar } from "@/lib/lessons/display";
import { useMessages } from "@/lib/settings/store";
import { toClusters } from "@/lib/typing/clusters";
import { cn } from "@/lib/utils";

const SPACE = " ";

interface KeyCardsProps {
  text: string;
  index: number;
  hasError: boolean;
}

function cardClass(isDone: boolean, isCurrent: boolean, hasError: boolean) {
  if (isDone) {
    return "bg-ok-wash border-ok-line text-ok-text";
  }
  if (isCurrent && hasError) {
    return "bg-bad-wash border-bad text-bad";
  }
  if (isCurrent) {
    return "border-line-strong text-ink bg-surface shadow-[0_8px_20px_rgba(31,35,40,0.08)]";
  }
  return "text-ink-soft border-line-soft bg-surface";
}

export function KeyCards({ text, index, hasError }: KeyCardsProps) {
  const { spaceKey } = useMessages();
  return (
    <div
      dir="rtl"
      className="flex shrink-0 flex-wrap justify-center gap-3.5 px-6 pt-8"
    >
      {toClusters(text).map((cluster) => {
        const isDone = index >= cluster.end;
        const isCurrent = index >= cluster.start && index < cluster.end;
        const isSpace = cluster.text === SPACE;
        return (
          <div
            key={cluster.start}
            className="relative flex flex-col items-center gap-2.5"
          >
            {isDone ? (
              <Check
                aria-hidden="true"
                className="text-ok absolute -top-8 size-[22px]"
                strokeWidth={3.5}
              />
            ) : null}
            <div
              lang="ar"
              className={cn(
                "flex h-[92px] items-center justify-center rounded-[14px] border-[1.5px] pb-1.5 font-semibold",
                isSpace ? "w-[120px] text-sm" : "w-[92px] text-[44px]",
                cardClass(isDone, isCurrent, hasError),
              )}
            >
              {displayChar(cluster.text, spaceKey)}
            </div>
            <span
              className={cn(
                "block h-1 w-full rounded-full",
                isCurrent ? "bg-brand" : "bg-transparent",
              )}
            />
          </div>
        );
      })}
    </div>
  );
}
