"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { HandZones, PostureTips } from "@/components/lesson-ui/explainers";
import { LessonFrame } from "@/components/lesson-ui/lesson-frame";
import { KeyHint } from "@/components/lesson-ui/outcomes";
import { HandsKeyboard } from "@/components/typing/hands-keyboard";
import { LessonFooter } from "@/components/typing/lesson-footer";
import { LessonHeader } from "@/components/typing/lesson-header";
import { Button } from "@/components/ui/button";
import { ANALYTICS_EVENTS, track } from "@/lib/analytics/posthog";
import { ARABIC_101_KEYS } from "@/lib/keyboard/layout";
import type { Lesson } from "@/lib/lessons/types";
import { recordStars } from "@/lib/progress/store";
import { useMessages } from "@/lib/settings/store";

const FULL_MARKS = { stars: 3, accuracy: 100 } as const;
const CONTINUE_CODES: ReadonlySet<string> = new Set(["Space", "Enter"]);
const ALL_CODES: ReadonlySet<string> = new Set(
  ARABIC_101_KEYS.map((key) => key.code),
);

const INTRO_STEPS = ["posture", "zones"] as const;

interface IntroLessonProps {
  lesson: Lesson;
  nextLessonId: string | undefined;
  previousLessonId: string | undefined;
}

export function IntroLesson({
  lesson,
  nextLessonId,
  previousLessonId,
}: IntroLessonProps) {
  const router = useRouter();
  const messages = useMessages();
  const [index, setIndex] = useState(0);
  const isLast = index === INTRO_STEPS.length - 1;

  function goNext() {
    if (!isLast) {
      setIndex(index + 1);
      return;
    }
    recordStars(lesson, FULL_MARKS.stars, FULL_MARKS.accuracy);
    track(ANALYTICS_EVENTS.introFinished, { lesson_id: lesson.id });
    router.push(nextLessonId === undefined ? "/" : `/lesson/${nextLessonId}`);
  }

  function goPrevious() {
    if (index > 0) {
      setIndex(index - 1);
    } else if (previousLessonId !== undefined) {
      router.push(`/lesson/${previousLessonId}`);
    }
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const onControl =
        event.target instanceof Element &&
        event.target.closest("a, button, [role=dialog]") !== null;
      if (event.repeat || onControl || !CONTINUE_CODES.has(event.code)) {
        return;
      }
      event.preventDefault();
      goNext();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const action = (
    <span className="flex flex-wrap items-center gap-4">
      <Button
        className="h-12 rounded-xl px-6 text-base font-bold"
        onClick={goNext}
      >
        {isLast ? messages.lesson.tryNow : messages.lesson.seated}
      </Button>
      <KeyHint keyLabel={messages.spaceKey} action={messages.toContinue} />
    </span>
  );

  return (
    <LessonFrame
      header={<LessonHeader lesson={lesson} onRestart={() => setIndex(0)} />}
      footer={
        <LessonFooter
          label={messages.ofTotal(index + 1, INTRO_STEPS.length)}
          progress={index / INTRO_STEPS.length}
          canGoBack={index > 0 || previousLessonId !== undefined}
          canGoNext
          action="continue"
          onPrevious={goPrevious}
          onNext={goNext}
        />
      }
    >
      {INTRO_STEPS[index] === "posture" ? (
        <PostureTips action={action} />
      ) : (
        <HandZones
          action={action}
          keyboard={
            <HandsKeyboard
              target={undefined}
              labeledCodes={ALL_CODES}
              showHands={false}
              zones
              className="size-full"
            />
          }
        />
      )}
    </LessonFrame>
  );
}
