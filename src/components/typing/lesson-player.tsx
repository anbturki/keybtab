"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { LessonFrame } from "@/components/lesson-ui/lesson-frame";
import { LessonScreen } from "@/components/lesson-ui/lesson-screen";
import { KeyHint } from "@/components/lesson-ui/outcomes";
import { typingStats } from "@/components/lesson-ui/primitives";
import { HandsKeyboard } from "@/components/typing/hands-keyboard";
import {
  type FooterAction,
  LessonFooter,
} from "@/components/typing/lesson-footer";
import { LessonHeader } from "@/components/typing/lesson-header";
import { LessonResult } from "@/components/typing/lesson-result";
import { Button } from "@/components/ui/button";
import { ANALYTICS_EVENTS, track } from "@/lib/analytics/posthog";
import {
  playFail,
  playKeyClick,
  playStepDone,
  playSuccess,
  playWrong,
} from "@/lib/audio";
import {
  ARABIC_101_KEYS,
  keyForCode,
  strokeForChar,
} from "@/lib/keyboard/layout";
import type { Lesson, LessonKind } from "@/lib/lessons/types";
import { usePreferences } from "@/lib/preferences/store";
import { recordResult } from "@/lib/progress/store";
import { useMessages, useSettings } from "@/lib/settings/store";
import { liveStats, type TypingState } from "@/lib/typing/engine";
import {
  buildScreens,
  combineResults,
  createSession,
  isResult,
  type LeadInKind,
  progressOf,
  type Screen,
  sessionReducer,
} from "@/lib/typing/session";

interface LessonPlayerProps {
  lesson: Lesson;
  nextLessonId: string | undefined;
  previousLessonId: string | undefined;
}

function nextStroke(text: string, index: number) {
  const pair = text.slice(index, index + 2);
  return strokeForChar(pair) ?? strokeForChar(text[index]);
}

function footerActionFor(screen: Screen | undefined): FooterAction {
  if (
    screen === undefined ||
    screen.kind === "intro" ||
    screen.kind === "type"
  ) {
    return "skip";
  }
  return "continue";
}

const FULL_LABEL_KINDS: ReadonlySet<LessonKind> = new Set([
  "posture",
  "words",
  "sentences",
  "test",
]);

const STATS_KINDS: ReadonlySet<LessonKind> = new Set([
  "words",
  "sentences",
  "test",
  "posture",
]);
const TIMED_KINDS: ReadonlySet<LessonKind> = new Set(["sentences", "posture"]);
const NO_KEYBOARD_KINDS: ReadonlySet<LessonKind> = new Set(["test"]);
const LEAD_INS: Partial<Record<LessonKind, LeadInKind>> = {
  hand: "zones",
  posture: "posture",
};
const CLOCK_TICK_MS = 1000;
const ALL_KEY_CODES: ReadonlySet<string> = new Set(
  ARABIC_101_KEYS.map((keyDef) => keyDef.code),
);

function useElapsedSeconds(typing: TypingState): number {
  const [now, setNow] = useState(0);
  const running =
    typing.startedAt !== undefined && typing.finishedAt === undefined;
  useEffect(() => {
    if (!running) {
      return;
    }
    setNow(performance.now());
    const timer = window.setInterval(
      () => setNow(performance.now()),
      CLOCK_TICK_MS,
    );
    return () => window.clearInterval(timer);
  }, [running]);
  if (typing.startedAt === undefined) {
    return 0;
  }
  return Math.max(
    0,
    (Math.max(now, typing.lastAt ?? 0) - typing.startedAt) / 1000,
  );
}

export function LessonPlayer({
  lesson,
  nextLessonId,
  previousLessonId,
}: LessonPlayerProps) {
  const router = useRouter();
  const messages = useMessages();
  const { testSeconds } = useSettings().goals;
  const screens = useMemo(
    () => buildScreens(lesson.steps, lesson.newChars, LEAD_INS[lesson.kind]),
    [lesson],
  );
  const [session, dispatch] = useReducer(
    sessionReducer,
    screens,
    createSession,
  );
  const preferences = usePreferences();
  const [stars, setStars] = useState(0);
  const recorded = useRef(false);
  const soundPrefs = useRef(preferences);
  soundPrefs.current = preferences;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) {
        return;
      }
      if (event.code === "Enter") {
        event.preventDefault();
        dispatch({ type: "next" });
        return;
      }
      if (keyForCode(event.code) === undefined) {
        return;
      }
      event.preventDefault();
      dispatch({
        type: "key",
        press: {
          code: event.code,
          shift: event.shiftKey,
          at: performance.now(),
        },
      });
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const elapsed = useElapsedSeconds(session.typing);
  const isTest = lesson.kind === "test";
  const timeUp = isTest && elapsed >= testSeconds;
  useEffect(() => {
    if (timeUp) {
      dispatch({ type: "time-up", at: performance.now() });
    }
  }, [timeUp]);
  const finished = isResult(session);
  const result = useMemo(
    () =>
      finished
        ? combineResults(session.completed, session.finishedAt ?? 0)
        : undefined,
    [finished, session.completed, session.finishedAt],
  );

  useEffect(() => {
    if (result === undefined || recorded.current) {
      return;
    }
    recorded.current = true;
    if (session.skipped) {
      setStars(0);
      return;
    }
    const earned = recordResult(lesson, result);
    setStars(earned);
    track(ANALYTICS_EVENTS.lessonFinished, {
      lesson_id: lesson.id,
      kind: lesson.kind,
      wpm: result.wpm,
      accuracy: result.accuracy,
      seconds: Math.round(result.seconds),
      stars: earned,
    });
    if (soundPrefs.current.feedbackSound) {
      (earned > 0 ? playSuccess : playFail)();
    }
  }, [result, lesson, session.skipped]);

  const { keyCount, lastKeyWasError } = session;
  useEffect(() => {
    if (keyCount === 0) {
      return;
    }
    if (soundPrefs.current.keySound) {
      playKeyClick();
    }
    if (lastKeyWasError && soundPrefs.current.feedbackSound) {
      playWrong();
    }
  }, [keyCount, lastKeyWasError]);

  const screenIndex = session.index;
  const previousIndex = useRef(screenIndex);
  useEffect(() => {
    const advanced = screenIndex > previousIndex.current;
    previousIndex.current = screenIndex;
    if (advanced && !finished && soundPrefs.current.feedbackSound) {
      playStepDone();
    }
  }, [screenIndex, finished]);

  const labeledCodes = useMemo(() => {
    const showEverything =
      lesson.knownChars.length === 0 || FULL_LABEL_KINDS.has(lesson.kind);
    if (showEverything) {
      return ALL_KEY_CODES;
    }
    const codes = new Set<string>();
    for (const char of lesson.knownChars) {
      const stroke = strokeForChar(char);
      if (stroke !== undefined) {
        codes.add(stroke.key.code);
      }
    }
    return codes;
  }, [lesson]);

  function goPrevious() {
    if (session.index > 0) {
      dispatch({ type: "previous" });
    } else if (previousLessonId !== undefined) {
      router.push(`/lesson/${previousLessonId}`);
    }
  }

  function goNext() {
    const kind = session.screens[session.index]?.kind;
    dispatch(
      kind === "type"
        ? { type: "skip", at: performance.now() }
        : { type: "next" },
    );
  }

  function restart() {
    recorded.current = false;
    dispatch({ type: "restart" });
  }

  if (finished && result !== undefined) {
    return (
      <LessonFrame
        header={<LessonHeader lesson={lesson} onRestart={restart} />}
      >
        <LessonResult
          lesson={lesson}
          result={result}
          stars={stars}
          nextLessonId={nextLessonId}
          onRetry={restart}
        />
      </LessonFrame>
    );
  }

  const screen = session.screens[session.index];
  const typingScreen = screen?.kind === "intro" || screen?.kind === "type";
  const target = typingScreen
    ? nextStroke(session.typing.text, session.typing.index)
    : undefined;
  const wantsKeyboard =
    screen?.kind === "zones" ||
    (typingScreen &&
      preferences.showKeyboard &&
      !NO_KEYBOARD_KINDS.has(lesson.kind));
  const live = liveStats(session.typing);
  const showStats = screen?.kind === "type" && STATS_KINDS.has(lesson.kind);
  const seconds = TIMED_KINDS.has(lesson.kind) ? elapsed : undefined;
  const remaining = Math.max(0, testSeconds - elapsed);
  const stats = isTest
    ? typingStats({ ...live, remaining }, messages.stats)
    : typingStats({ ...live, seconds }, messages.stats);

  return (
    <LessonFrame
      header={<LessonHeader lesson={lesson} onRestart={restart} />}
      footer={
        <LessonFooter
          label={
            isTest
              ? messages.lesson.testLength(testSeconds)
              : messages.ofTotal(
                  Math.min(session.index + 1, session.screens.length),
                  session.screens.length,
                )
          }
          progress={isTest ? elapsed / testSeconds : progressOf(session)}
          tone={isTest ? "brand" : "ok"}
          canGoBack={session.index > 0 || previousLessonId !== undefined}
          canGoNext={
            screen?.kind !== "type" || session.index < session.screens.length
          }
          action={footerActionFor(screen)}
          onPrevious={goPrevious}
          onNext={goNext}
        />
      }
    >
      {screen === undefined ? null : (
        <LessonScreen
          kind={lesson.kind}
          screen={screen}
          text={session.typing.text}
          index={session.typing.index}
          hasError={session.lastKeyWasError}
          target={target}
          stats={showStats ? stats : undefined}
          keyboard={
            wantsKeyboard ? (
              <HandsKeyboard
                target={target}
                labeledCodes={
                  screen.kind === "zones" ? ALL_KEY_CODES : labeledCodes
                }
                showHands={preferences.showHands && screen.kind !== "zones"}
                zones={screen.kind === "zones"}
                className="size-full"
              />
            ) : undefined
          }
          action={
            <span className="flex items-center gap-4">
              <Button
                className="h-12 rounded-xl px-6 text-base font-bold"
                onClick={() => dispatch({ type: "next" })}
              >
                {screen.kind === "zones"
                  ? messages.lesson.tryNow
                  : messages.lesson.seated}
              </Button>
              <KeyHint
                keyLabel={messages.spaceKey}
                action={messages.toContinue}
              />
            </span>
          }
        />
      )}
    </LessonFrame>
  );
}
