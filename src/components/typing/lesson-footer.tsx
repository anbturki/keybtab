import { ArrowLeft, ArrowRight } from "lucide-react";
import { StepFooter } from "@/components/lesson-ui/lesson-frame";
import type { MeterTone } from "@/components/lesson-ui/primitives";
import { Button } from "@/components/ui/button";
import { useMessages } from "@/lib/settings/store";

export const FOOTER_ACTIONS = ["skip", "continue"] as const;
export type FooterAction = (typeof FOOTER_ACTIONS)[number];

interface LessonFooterProps {
  label: string;
  progress: number;
  tone?: MeterTone;
  canGoBack: boolean;
  canGoNext: boolean;
  action: FooterAction;
  onPrevious: () => void;
  onNext: () => void;
}

export function LessonFooter({
  label,
  progress,
  tone,
  canGoBack,
  canGoNext,
  action,
  onPrevious,
  onNext,
}: LessonFooterProps) {
  const { footer } = useMessages();
  return (
    <StepFooter
      label={label}
      progress={progress}
      tone={tone}
      start={
        <Button
          variant="ghost"
          className="text-ink-soft h-10 rounded-xl px-3"
          disabled={!canGoBack}
          onClick={(event) => {
            event.currentTarget.blur();
            onPrevious();
          }}
        >
          <ArrowRight className="size-4 ltr:-scale-x-100" />
          {footer.previous}
        </Button>
      }
      end={
        <Button
          variant={action === "continue" ? "default" : "ghost"}
          className="h-10 rounded-xl px-4"
          disabled={!canGoNext}
          onClick={(event) => {
            event.currentTarget.blur();
            onNext();
          }}
        >
          {footer[action]}
          <ArrowLeft className="size-4 ltr:-scale-x-100" />
        </Button>
      }
    />
  );
}
