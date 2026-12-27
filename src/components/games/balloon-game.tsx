"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Balloon } from "@/components/games/balloon";
import { GameResult } from "@/components/games/game-result";
import { LessonFrame } from "@/components/lesson-ui/lesson-frame";
import { Keycap } from "@/components/lesson-ui/primitives";
import { LessonFooter } from "@/components/typing/lesson-footer";
import { LessonHeader } from "@/components/typing/lesson-header";
import { Button } from "@/components/ui/button";
import { ANALYTICS_EVENTS, track } from "@/lib/analytics/posthog";
import {
  playFail,
  playKeyClick,
  playPop,
  playSuccess,
  playWrong,
} from "@/lib/audio";
import {
  createGame,
  gameStars,
  popBalloon,
  startGame,
  stepGame,
} from "@/lib/games/balloons";
import { charsForKeyEvent, keyForCode } from "@/lib/keyboard/layout";
import type { Lesson } from "@/lib/lessons/types";
import { usePreferences } from "@/lib/preferences/store";
import { recordStars } from "@/lib/progress/store";
import { PACE_FACTORS } from "@/lib/settings/choices";
import { useMessages, useSettings } from "@/lib/settings/store";

const MAX_FRAME_SECONDS = 0.1;

interface BalloonGameProps {
  lesson: Lesson;
  nextLessonId: string | undefined;
  previousLessonId: string | undefined;
}

export function BalloonGame({
  lesson,
  nextLessonId,
  previousLessonId,
}: BalloonGameProps) {
  const router = useRouter();
  const messages = useMessages();
  const { game: rules } = useSettings();
  const chars = lesson.gameChars ?? [];
  const [game, setGame] = useState(() => createGame(chars, rules.balloons));
  const gameRef = useRef(game);
  const preferences = usePreferences();
  const prefsRef = useRef(preferences);
  prefsRef.current = preferences;
  const recorded = useRef(false);

  const commit = useCallback((next: typeof game) => {
    gameRef.current = next;
    setGame(next);
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) {
        return;
      }
      if (event.code === "Enter") {
        commit(startGame(gameRef.current));
        return;
      }
      if (keyForCode(event.code) === undefined) {
        return;
      }
      event.preventDefault();
      const char = charsForKeyEvent(event.code, event.shiftKey);
      const before = gameRef.current;
      if (char === undefined || before.phase !== "playing") {
        return;
      }
      const after = popBalloon(before, char);
      commit(after);
      if (prefsRef.current.keySound) {
        playKeyClick();
      }
      if (prefsRef.current.feedbackSound) {
        (after.popped > before.popped ? playPop : playWrong)();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commit]);

  const playing = game.phase === "playing";
  const pace = PACE_FACTORS[rules.pace];
  useEffect(() => {
    if (!playing) {
      return;
    }
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const seconds = Math.min((now - last) / 1000, MAX_FRAME_SECONDS);
      last = now;
      commit(stepGame(gameRef.current, seconds * pace, Math.random));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, pace, commit]);

  const stars = gameStars(game);
  const done = game.phase === "done";
  useEffect(() => {
    if (!done || recorded.current) {
      return;
    }
    recorded.current = true;
    const accuracy = Math.round((game.popped / game.total) * 100);
    recordStars(lesson, stars, accuracy);
    track(ANALYTICS_EVENTS.gameFinished, {
      lesson_id: lesson.id,
      popped: game.popped,
      total: game.total,
      stars,
    });
    if (prefsRef.current.feedbackSound) {
      (stars > 0 ? playSuccess : playFail)();
    }
  }, [done, game.popped, game.total, lesson, stars]);

  function restart() {
    recorded.current = false;
    commit(createGame(chars, rules.balloons));
  }

  const handled = game.popped + game.missed;

  return (
    <LessonFrame
      header={<LessonHeader lesson={lesson} onRestart={restart} />}
      footer={
        <LessonFooter
          label={messages.ofTotal(handled, game.total)}
          progress={handled / game.total}
          canGoBack={previousLessonId !== undefined}
          canGoNext={nextLessonId !== undefined}
          action="skip"
          onPrevious={() => router.push(`/lesson/${previousLessonId}`)}
          onNext={() => router.push(`/lesson/${nextLessonId}`)}
        />
      }
    >
      {done ? (
        <GameResult
          stars={stars}
          popped={game.popped}
          total={game.total}
          missed={game.missed}
          errors={game.errors}
          nextLessonId={nextLessonId}
          onRetry={restart}
        />
      ) : (
        <div className="relative size-full overflow-hidden bg-sky">
          <div className="absolute inset-x-7 top-[18px] z-10 flex items-center justify-between">
            <span className="flex h-11 items-center gap-2 rounded-full bg-surface px-4 text-base font-bold">
              {messages.game.popped}
              <b className="text-brand-text text-xl tabular-nums">
                {game.popped}
              </b>
              {messages.game.outOf(game.total)}
            </span>
            <span className="flex h-11 items-center gap-2 rounded-full bg-surface px-4 text-base font-bold">
              {messages.game.missed}
              <b className="text-bad text-xl tabular-nums">{game.missed}</b>
            </span>
          </div>
          {game.balloons.map((balloon) => (
            <Balloon key={balloon.id} balloon={balloon} />
          ))}
          <p className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 rounded-full bg-surface px-[18px] py-2.5 text-[15px] whitespace-nowrap text-ink-prompt">
            {messages.game.hint}
          </p>
          {game.phase === "ready" ? (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 bg-surface/60 backdrop-blur-sm">
              <p className="px-5 text-center text-3xl">{messages.game.ready}</p>
              <div className="flex gap-3" lang="ar" dir="rtl">
                {chars.map((char) => (
                  <Keycap key={char}>{char}</Keycap>
                ))}
              </div>
              <Button
                className="h-12 rounded-xl px-6 text-base font-bold"
                onClick={() => commit(startGame(game))}
              >
                {messages.game.start}
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </LessonFrame>
  );
}
