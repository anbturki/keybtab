import type { ReactNode } from "react";
import { Meter, type MeterTone } from "@/components/lesson-ui/primitives";
import { useDirection, useMessages } from "@/lib/settings/store";
import { cn } from "@/lib/utils";

interface LessonFrameProps {
  header: ReactNode;
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function LessonFrame({
  header,
  footer,
  className,
  children,
}: LessonFrameProps) {
  const direction = useDirection();
  return (
    <div dir={direction} className="bg-stage text-ink flex size-full flex-col">
      {header}
      <main
        className={cn(
          "relative flex min-h-0 flex-1 flex-col items-center justify-center",
          className,
        )}
      >
        {children}
      </main>
      {footer}
    </div>
  );
}

interface LessonBarProps {
  number: string;
  title: string;
  back?: ReactNode;
  tools?: ReactNode;
}

export function LessonBar({ number, title, back, tools }: LessonBarProps) {
  const messages = useMessages();
  return (
    <header className="border-line flex h-16 shrink-0 items-center justify-between gap-4 border-b bg-surface px-4 max-sm:gap-1 max-sm:px-2">
      <div className="flex min-w-0 items-center gap-2">
        {back}
        <span className="text-brand-text flex h-7 min-w-[34px] items-center justify-center rounded-lg bg-brand-tint px-2 text-sm font-extrabold tabular-nums">
          {number}
        </span>
        <h1 className="truncate text-[17px] font-bold">{title}</h1>
      </div>
      <nav
        aria-label={messages.tools.label}
        className="text-ink-soft flex items-center gap-0.5"
      >
        {tools}
      </nav>
    </header>
  );
}

interface StepFooterProps {
  label: string;
  progress: number;
  tone?: MeterTone;
  start?: ReactNode;
  end?: ReactNode;
}

export function StepFooter({
  label,
  progress,
  tone,
  start,
  end,
}: StepFooterProps) {
  return (
    <footer className="border-line grid h-16 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-4 border-t bg-surface px-4 max-sm:gap-1 max-sm:px-2">
      <div className="flex justify-start">{start}</div>
      <div className="flex items-center gap-3.5 max-sm:gap-2">
        <span className="text-ink-soft text-[13px] whitespace-nowrap">
          {label}
        </span>
        <Meter
          value={progress}
          tone={tone}
          label={label}
          className="w-[min(440px,40vw)] max-sm:w-[12vw]"
        />
      </div>
      <div className="flex justify-end">{end}</div>
    </footer>
  );
}
