import type { ReactNode } from "react";
import type { Messages } from "@/lib/i18n/messages";
import { useMessages } from "@/lib/settings/store";
import { cn } from "@/lib/utils";

export const METER_TONES = ["ok", "brand"] as const;
export type MeterTone = (typeof METER_TONES)[number];

interface MeterProps {
  value: number;
  tone?: MeterTone;
  label?: string;
  className?: string;
}

export function Meter({ value, tone = "ok", label, className }: MeterProps) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        "bg-line block h-2 overflow-hidden rounded-full",
        className,
      )}
    >
      <span
        className={cn(
          "block h-full rounded-full transition-[width] duration-300",
          tone === "ok" ? "bg-ok" : "bg-brand",
        )}
        style={{ width: `${percent}%` }}
      />
    </span>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="bg-brand-wash text-brand-text self-center rounded-full px-3.5 py-1 text-[13px] font-bold">
      {children}
    </span>
  );
}

export const KEYCAP_SIZES = ["sm", "md", "lg", "wide"] as const;
export type KeycapSize = (typeof KEYCAP_SIZES)[number];

const KEYCAP_CLASS: Record<KeycapSize, string> = {
  sm: "size-9 rounded-lg pb-1 text-xl shadow-[inset_0_-4px_0_var(--brand-deep)]",
  md: "size-[68px] rounded-2xl pb-1.5 text-[40px] shadow-[inset_0_-7px_0_var(--brand-deep)]",
  lg: "size-24 rounded-[20px] pb-2 text-[44px] shadow-[inset_0_-10px_0_var(--brand-deep)]",
  wide: "h-[60px] w-[200px] rounded-[14px] pb-1.5 text-xl shadow-[inset_0_-7px_0_var(--brand-deep)]",
};

interface KeycapProps {
  size?: KeycapSize;
  children: ReactNode;
}

export function Keycap({ size = "md", children }: KeycapProps) {
  return (
    <span
      lang="ar"
      className={cn(
        "bg-brand inline-flex shrink-0 items-center justify-center font-bold text-white",
        KEYCAP_CLASS[size],
      )}
    >
      {children}
    </span>
  );
}

export interface StatItem {
  label: string;
  value: string;
}

export function StatsChip({ stats }: { stats: readonly StatItem[] }) {
  const messages = useMessages();
  return (
    <dl
      aria-label={messages.stats.label}
      className="border-line text-ink-soft absolute end-5 top-4 z-10 m-0 flex h-9 items-center gap-3.5 rounded-full border bg-surface px-3.5 text-[13px]"
    >
      {stats.map((stat) => (
        <div key={stat.label} className="flex items-baseline gap-1.5">
          <dt>{stat.label}</dt>
          <dd className="text-ink text-[15px] font-extrabold tabular-nums">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function formatClock(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = String(whole % 60).padStart(2, "0");
  return `${minutes}:${rest}`;
}

interface TypingStatsInput {
  wpm: number;
  accuracy: number;
  seconds?: number;
  remaining?: number;
}

export function typingStats(
  { wpm, accuracy, seconds, remaining }: TypingStatsInput,
  labels: Messages["stats"],
): StatItem[] {
  const stats: StatItem[] = [
    { label: labels.speed, value: labels.speedValue(wpm) },
    { label: labels.accuracy, value: `${accuracy}%` },
  ];
  if (seconds !== undefined) {
    stats.push({ label: labels.time, value: formatClock(seconds) });
  }
  if (remaining !== undefined) {
    stats.push({
      label: labels.remaining,
      value: formatClock(Math.ceil(remaining)),
    });
  }
  return stats;
}
