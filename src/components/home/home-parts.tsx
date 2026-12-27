import { Trophy } from "lucide-react";
import type { ReactNode } from "react";
import { Keycap } from "@/components/lesson-ui/primitives";
import { displayChar } from "@/lib/lessons/display";
import { useLanguage, useMessages, useSettings } from "@/lib/settings/store";

interface HomeToolbarProps {
  score: number;
  done: number;
  total: number;
  brand: ReactNode;
  tools: ReactNode;
}

export function BrandLockup() {
  const { name } = useSettings();
  const language = useLanguage();
  return (
    <span className="text-brand-text text-2xl font-extrabold">
      {name[language]}
    </span>
  );
}

export function HomeToolbar({
  score,
  done,
  total,
  brand,
  tools,
}: HomeToolbarProps) {
  const { home } = useMessages();
  return (
    <header className="border-line flex shrink-0 flex-wrap items-center justify-between gap-3 border-b bg-surface px-6 py-3">
      {brand}
      <nav
        aria-label={home.tools}
        className="flex flex-wrap items-center gap-2"
      >
        <span className="bg-chip flex items-center gap-2 rounded-full px-3 py-2 text-sm text-ink-tool">
          <Trophy className="size-[18px] text-warn" />
          <b className="text-ink tabular-nums">{score}</b> {home.points}
        </span>
        <span className="bg-chip flex items-center gap-2.5 rounded-full px-3 py-2 text-sm text-ink-tool">
          <span className="block h-1.5 w-[72px] overflow-hidden rounded-full bg-track">
            <span
              className="bg-brand block h-full"
              style={{ width: `${Math.round((done / total) * 100)}%` }}
            />
          </span>
          <b className="text-ink tabular-nums">{done}</b>{" "}
          {home.ofLessons(total)}
        </span>
        {tools}
      </nav>
    </header>
  );
}

interface ContinueCardProps {
  eyebrow: string;
  title: string;
  meta: string;
  keys: readonly string[];
  actions: ReactNode;
}

export function ContinueCard({
  eyebrow,
  title,
  meta,
  keys,
  actions,
}: ContinueCardProps) {
  const { home, spaceKey } = useMessages();
  return (
    <section
      aria-label={home.continueLabel}
      className="border-line flex flex-wrap items-center justify-between gap-6 rounded-[20px] border bg-surface p-7"
    >
      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-2">
        <span className="text-ink-soft text-sm">{eyebrow}</span>
        <h1 className="text-3xl leading-[1.3] font-extrabold">{title}</h1>
        <span className="text-ink-soft text-[15px]">{meta}</span>
        <div className="mt-3 flex flex-wrap items-center gap-3">{actions}</div>
      </div>
      {keys.length > 0 ? (
        <div aria-hidden="true" dir="rtl" className="flex gap-3">
          {keys.map((key) => (
            <Keycap key={key} size="lg">
              {displayChar(key, spaceKey)}
            </Keycap>
          ))}
        </div>
      ) : null}
    </section>
  );
}

interface StageSectionProps {
  id: string;
  title: string;
  summary: string;
  count: string;
  children: ReactNode;
}

export function StageSection({
  id,
  title,
  summary,
  count,
  children,
}: StageSectionProps) {
  return (
    <section id={id} className="flex scroll-mt-4 flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="text-[22px] font-extrabold">{title}</h2>
          <p className="text-ink-soft text-sm">{summary}</p>
        </div>
        <span className="text-ink-soft text-sm">{count}</span>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3.5">
        {children}
      </div>
    </section>
  );
}
