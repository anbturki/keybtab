import { toClusters } from "@/lib/typing/clusters";
import { cn } from "@/lib/utils";

export const TEXT_SIZES = ["line", "sentence", "passage", "poster"] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

const SIZE_CLASS: Record<TextSize, string> = {
  line: "max-w-[900px] text-center text-[38px] leading-[1.7]",
  sentence: "max-w-[860px] text-center text-[34px] leading-[1.8]",
  passage: "text-start text-[30px] leading-[2.15]",
  poster: "text-center text-[104px] leading-[1.5]",
};

interface TypedTextProps {
  text: string;
  index: number;
  hasError: boolean;
  size?: TextSize;
}

function clusterClass(isDone: boolean, isCurrent: boolean, hasError: boolean) {
  if (isDone) {
    return "text-ok-text";
  }
  if (isCurrent && hasError) {
    return "text-bad bg-bad-wash underline decoration-bad";
  }
  if (isCurrent) {
    return "text-ink underline decoration-brand";
  }
  return "text-ink-faint";
}

export function TypedText({
  text,
  index,
  hasError,
  size = "line",
}: TypedTextProps) {
  return (
    <p
      lang="ar"
      dir="rtl"
      className={cn("m-0 w-full font-medium break-words", SIZE_CLASS[size])}
    >
      {toClusters(text).map((cluster) => {
        const isDone = index >= cluster.end;
        const isCurrent = index >= cluster.start && index < cluster.end;
        return (
          <span
            key={cluster.start}
            className={cn(
              "decoration-4 underline-offset-[0.35em]",
              clusterClass(isDone, isCurrent, hasError),
            )}
          >
            {cluster.text}
          </span>
        );
      })}
    </p>
  );
}

type SentenceProps = Omit<TypedTextProps, "size">;

export function SentenceLine({ text, index, hasError }: SentenceProps) {
  const progress = text.length === 0 ? 0 : index / text.length;
  return (
    <div className="flex w-full max-w-[860px] shrink-0 flex-col items-center gap-2.5 px-6">
      <TypedText
        text={text}
        index={index}
        hasError={hasError}
        size="sentence"
      />
      <span className="block h-[3px] w-full overflow-hidden rounded-full bg-line-soft">
        <span
          className="bg-brand block h-full transition-[width] duration-200"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </span>
    </div>
  );
}

export function PassageCard({ text, index, hasError }: SentenceProps) {
  return (
    <div className="border-line w-full max-w-[960px] shrink-0 rounded-3xl border bg-surface px-11 py-9">
      <TypedText text={text} index={index} hasError={hasError} size="passage" />
    </div>
  );
}
