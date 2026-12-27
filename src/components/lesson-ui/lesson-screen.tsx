import type { ReactNode } from "react";
import { HandZones, PostureTips } from "@/components/lesson-ui/explainers";
import { KeyCards } from "@/components/lesson-ui/key-cards";
import { KeyIntro } from "@/components/lesson-ui/key-intro";
import { GoodJob } from "@/components/lesson-ui/outcomes";
import { type StatItem, StatsChip } from "@/components/lesson-ui/primitives";
import {
  PassageCard,
  SentenceLine,
  TypedText,
} from "@/components/lesson-ui/typed-text";
import type { KeyStroke } from "@/lib/keyboard/layout";
import type { LessonKind } from "@/lib/lessons/types";
import { useMessages } from "@/lib/settings/store";
import { isCardText } from "@/lib/typing/clusters";
import type { Screen } from "@/lib/typing/session";
import { cn } from "@/lib/utils";

const PASSAGE_KINDS: ReadonlySet<LessonKind> = new Set(["test", "posture"]);

interface LessonScreenProps {
  kind: LessonKind;
  screen: Screen;
  text: string;
  index: number;
  hasError: boolean;
  target: KeyStroke | undefined;
  stats: readonly StatItem[] | undefined;
  keyboard: ReactNode;
  action: ReactNode;
}

function Prompt({
  kind,
  screen,
  text,
  index,
  hasError,
  target,
}: Omit<LessonScreenProps, "stats" | "keyboard" | "action">) {
  if (screen.kind === "intro") {
    return <KeyIntro char={screen.text} stroke={target} />;
  }
  if (isCardText(text)) {
    return <KeyCards text={text} index={index} hasError={hasError} />;
  }
  if (PASSAGE_KINDS.has(kind)) {
    return <PassageCard text={text} index={index} hasError={hasError} />;
  }
  if (kind === "sentences") {
    return <SentenceLine text={text} index={index} hasError={hasError} />;
  }
  return (
    <div className="flex w-full shrink-0 justify-center px-6">
      <TypedText text={text} index={index} hasError={hasError} />
    </div>
  );
}

export function LessonScreen(props: LessonScreenProps) {
  const messages = useMessages();
  const { screen, kind, stats, keyboard, action } = props;
  if (screen.kind === "zones") {
    return <HandZones keyboard={keyboard} action={action} />;
  }
  if (screen.kind === "posture") {
    return <PostureTips action={action} />;
  }
  if (screen.kind === "good-job") {
    return <GoodJob chars={screen.chars} />;
  }
  return (
    <div
      className={cn(
        "flex size-full min-h-0 flex-col items-center justify-center gap-6 px-6 pb-4",
        stats === undefined ? "pt-6" : "pt-16",
      )}
    >
      {stats === undefined ? null : <StatsChip stats={stats} />}
      <Prompt {...props} />
      {kind === "test" ? (
        <p className="text-ink-soft text-[15px]">{messages.lesson.testNote}</p>
      ) : null}
      {keyboard === undefined ? null : (
        <div className="flex min-h-0 w-full max-w-[1004px] flex-1 justify-center">
          {keyboard}
        </div>
      )}
    </div>
  );
}
