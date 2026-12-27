import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { displayChar } from "@/lib/lessons/display";
import { useMessages } from "@/lib/settings/store";
import { cn } from "@/lib/utils";

const STAR_PATH =
  "M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3-4.6-4.5 6.4-.9Z";
const STAR_SIZES = [52, 68, 52] as const;

export function StarRow({ stars }: { stars: number }) {
  const messages = useMessages();
  return (
    <div
      role="img"
      aria-label={messages.result.stars(stars, STAR_SIZES.length)}
      className="flex items-end gap-2.5"
    >
      {STAR_SIZES.map((size, index) => {
        const earned = index < stars;
        return (
          <svg
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed three-slot row
            key={index}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d={STAR_PATH}
              fill={earned ? "#f5b301" : "var(--chip)"}
              stroke={earned ? "#e0a100" : "var(--line-strong)"}
              strokeWidth={1.2}
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
    </div>
  );
}

export const NOTE_TONES = ["ok", "warn", "plain"] as const;
export type NoteTone = (typeof NOTE_TONES)[number];

const NOTE_CLASS: Record<NoteTone, string> = {
  ok: "text-ok-text",
  warn: "text-warn",
  plain: "text-ink-soft",
};

export interface ResultStat {
  label: string;
  value: string;
  note?: string;
  tone?: NoteTone;
}

interface ResultCardProps {
  stars: number;
  title: string;
  message: string;
  stats: readonly ResultStat[];
  missed: readonly string[];
  actions: ReactNode;
}

export function ResultCard({
  stars,
  title,
  message,
  stats,
  missed,
  actions,
}: ResultCardProps) {
  const { result, spaceKey } = useMessages();
  return (
    <section
      aria-label={result.label}
      className="border-line flex w-[min(480px,calc(100%-32px))] flex-col items-center gap-6 rounded-3xl border bg-surface px-9 pt-9 pb-7 shadow-[0_18px_40px_rgba(31,35,40,0.06)]"
    >
      <StarRow stars={stars} />
      <div className="flex flex-col items-center gap-1.5 text-center">
        <h2 className="text-3xl font-extrabold">{title}</h2>
        <p className="text-ink-soft text-[15px]">{message}</p>
      </div>
      <dl className="grid w-full grid-cols-3 gap-2.5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col items-center gap-0.5 rounded-[14px] bg-page px-2 py-3.5"
          >
            <dt className="text-ink-soft text-[13px]">{stat.label}</dt>
            <dd className="text-[28px] font-extrabold tabular-nums">
              {stat.value}
            </dd>
            {stat.note === undefined ? null : (
              <dd className={cn("text-xs", NOTE_CLASS[stat.tone ?? "plain"])}>
                {stat.note}
              </dd>
            )}
          </div>
        ))}
      </dl>
      {missed.length > 0 ? (
        <div className="flex w-full items-center justify-between gap-3 rounded-[14px] border border-dashed border-bad-line bg-bad-soft px-3.5 py-3">
          <span className="text-ink-soft text-sm">{result.missed}</span>
          <span className="flex gap-1.5" lang="ar">
            {missed.map((char) => (
              <span
                key={char}
                className="border-line text-bad flex size-9 items-center justify-center rounded-[10px] border bg-surface text-xl"
              >
                {displayChar(char, spaceKey)}
              </span>
            ))}
          </span>
        </div>
      ) : null}
      <div className="flex w-full flex-col gap-2">{actions}</div>
    </section>
  );
}

export function GoodJob({ chars }: { chars: readonly string[] }) {
  const messages = useMessages();
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-10">
      <div className="flex flex-col items-center gap-6">
        <div className="flex size-[200px] items-center justify-center rounded-full bg-halo">
          <div className="bg-ok flex size-[160px] items-center justify-center rounded-full ring-[6px] ring-surface">
            <Check className="size-20 text-white" strokeWidth={5} />
          </div>
        </div>
        <p className="text-3xl font-extrabold">{messages.wellDone}</p>
      </div>
      <div className="flex flex-col items-center gap-6">
        <p className="text-ink-soft text-2xl">{messages.lesson.nextUp}</p>
        <div dir="rtl" className="flex gap-6">
          {chars.map((char) => {
            const label = displayChar(char, messages.spaceKey);
            const isWord = Array.from(label).length > 2;
            return (
              <div
                key={char}
                lang="ar"
                className={cn(
                  "border-line text-ink flex h-[112px] items-center justify-center rounded-2xl border bg-surface",
                  isWord ? "min-w-[200px] px-8 text-4xl" : "w-[112px] text-6xl",
                )}
              >
                {label}
              </div>
            );
          })}
        </div>
      </div>
      <KeyHint keyLabel={messages.spaceKey} action={messages.toContinue} />
    </div>
  );
}

export function KeyHint({
  keyLabel,
  action,
}: {
  keyLabel: string;
  action: string;
}) {
  const messages = useMessages();
  return (
    <p className="text-ink-soft flex items-center gap-2 text-sm whitespace-nowrap">
      {messages.press}
      <kbd className="border-line text-ink rounded-md border border-b-[3px] bg-surface px-2.5 py-0.5 font-sans text-xs font-bold">
        {keyLabel}
      </kbd>
      {action}
    </p>
  );
}
