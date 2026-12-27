import Link from "next/link";
import {
  KeyHint,
  ResultCard,
  type ResultStat,
} from "@/components/lesson-ui/outcomes";
import { useEnterToGo } from "@/components/typing/use-enter-to-go";
import { Button } from "@/components/ui/button";
import type { Messages } from "@/lib/i18n/messages";
import { targetFor } from "@/lib/lessons/course";
import type { Lesson, LessonTarget } from "@/lib/lessons/types";
import { MAX_STARS } from "@/lib/progress/store";
import { useMessages, useSettings } from "@/lib/settings/store";
import type { TypingResult } from "@/lib/typing/engine";

const MISSED_LIMIT = 4;
const BUTTON_CLASS = "h-[50px] rounded-xl text-base font-bold";

interface LessonResultProps {
  lesson: Lesson;
  result: TypingResult;
  stars: number;
  nextLessonId: string | undefined;
  onRetry: () => void;
}

export function resultMessage(
  stars: number,
  result: Messages["result"],
): string {
  if (stars === 0) {
    return result.belowGoal;
  }
  if (stars === MAX_STARS) {
    return result.allStars;
  }
  return result.passed;
}

export function resultStats(
  target: LessonTarget,
  result: TypingResult,
  labels: Messages["stats"],
): ResultStat[] {
  return [
    {
      label: labels.speed,
      value: String(result.wpm),
      note: labels.goal(String(target.wpm)),
      tone: result.wpm >= target.wpm ? "ok" : "warn",
    },
    {
      label: labels.accuracy,
      value: `${result.accuracy}%`,
      note: labels.goal(`${target.accuracy}%`),
      tone: result.accuracy >= target.accuracy ? "ok" : "warn",
    },
    { label: labels.errors, value: String(result.errors) },
  ];
}

export function LessonResult({
  lesson,
  result,
  stars,
  nextLessonId,
  onRetry,
}: LessonResultProps) {
  const messages = useMessages();
  const target = targetFor(lesson, useSettings());
  const passed = stars > 0;
  const nextHref =
    passed && nextLessonId !== undefined
      ? `/lesson/${nextLessonId}`
      : undefined;
  useEnterToGo(nextHref);
  const missed = Object.entries(result.missedChars)
    .sort((left, right) => right[1] - left[1])
    .slice(0, MISSED_LIMIT)
    .map(([char]) => char);

  return (
    <div className="flex flex-1 items-center justify-center py-6">
      <ResultCard
        stars={stars}
        title={passed ? messages.wellDone : messages.tryAgain}
        message={resultMessage(stars, messages.result)}
        stats={resultStats(target, result, messages.stats)}
        missed={missed}
        actions={
          <>
            {nextHref === undefined ? null : (
              <Button asChild className={BUTTON_CLASS}>
                <Link href={nextHref}>{messages.result.nextLesson}</Link>
              </Button>
            )}
            <Button
              variant={passed ? "outline" : "default"}
              className={BUTTON_CLASS}
              onClick={onRetry}
            >
              {messages.result.retry}
            </Button>
            <Button variant="ghost" asChild className="h-10 rounded-xl">
              <Link href="/">{messages.result.lessonList}</Link>
            </Button>
            {nextHref === undefined ? null : (
              <span className="flex justify-center">
                <KeyHint keyLabel="Enter" action={messages.toNextLesson} />
              </span>
            )}
          </>
        }
      />
    </div>
  );
}
