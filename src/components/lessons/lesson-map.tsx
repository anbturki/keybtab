"use client";

import {
  ChevronLeft,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  BrandLockup,
  ContinueCard,
  HomeToolbar,
  StageSection,
} from "@/components/home/home-parts";
import { StageChips } from "@/components/home/stage-chips";
import {
  LessonTileFace,
  type TileState,
  tileClass,
} from "@/components/lessons/lesson-tile";
import { SkipAheadDialog } from "@/components/lessons/skip-ahead-dialog";
import { LookSwitches } from "@/components/settings/look-switches";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { type Course, lessonNumberLabel } from "@/lib/lessons/course";
import type { Lesson } from "@/lib/lessons/types";
import {
  isSoundOn,
  updatePreferences,
  usePreferences,
} from "@/lib/preferences/store";
import {
  isUnlocked,
  type ProgressMap,
  resetProgress,
  useProgress,
} from "@/lib/progress/store";
import {
  useCourse,
  useDirection,
  useLanguage,
  useMessages,
} from "@/lib/settings/store";

const POINTS_PER_STAR = 10;
const TOOL_CLASS = "text-ink-tool size-11 rounded-xl";

function starsOf(progress: ProgressMap, lesson: Lesson): number {
  return progress[lesson.id]?.stars ?? 0;
}

function tileState(
  course: Course,
  lesson: Lesson,
  progress: ProgressMap,
  nextId: string | undefined,
): TileState {
  if (starsOf(progress, lesson) > 0) {
    return "done";
  }
  if (lesson.id === nextId) {
    return "next";
  }
  return isUnlocked(course, lesson.id, progress) ? "open" : "locked";
}

function HomeTools() {
  const preferences = usePreferences();
  const soundOn = isSoundOn(preferences);
  const direction = useDirection();
  const { home, tools } = useMessages();
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className={TOOL_CLASS}
        aria-label={tools.sound}
        aria-pressed={soundOn}
        onClick={() =>
          updatePreferences({ keySound: !soundOn, feedbackSound: !soundOn })
        }
      >
        {soundOn ? (
          <Volume2 className="size-5" />
        ) : (
          <VolumeX className="size-5" />
        )}
      </Button>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={TOOL_CLASS}
            aria-label={tools.settings}
          >
            <Settings className="size-5" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-64" dir={direction}>
          <Button
            variant="destructive"
            className="w-full justify-start gap-2"
            onClick={resetProgress}
          >
            <RotateCcw className="size-4" />
            {home.resetProgress}
          </Button>
          <LookSwitches />
        </PopoverContent>
      </Popover>
    </>
  );
}

export function LessonMap() {
  const progress = useProgress();
  const course = useCourse();
  const direction = useDirection();
  const language = useLanguage();
  const { home, ofTotal } = useMessages();
  const [skipTarget, setSkipTarget] = useState<Lesson>();
  const completed = course.lessons.filter(
    (lesson) => starsOf(progress, lesson) > 0,
  );
  const score = completed.reduce(
    (sum, lesson) => sum + starsOf(progress, lesson) * POINTS_PER_STAR,
    0,
  );
  const nextLesson = course.lessons.find(
    (lesson) => starsOf(progress, lesson) === 0,
  );
  const nextStage = course.stages.find(
    (stage) => stage.id === nextLesson?.stageId,
  );
  const firstStageId = course.stages[0]?.id;

  return (
    <div dir={direction} className="bg-page text-ink flex h-full flex-col">
      <SkipAheadDialog
        lesson={skipTarget}
        onClose={() => setSkipTarget(undefined)}
      />
      <HomeToolbar
        score={score}
        done={completed.length}
        total={course.lessons.length}
        brand={
          <Link href="/" className="text-ink flex items-center gap-2.5">
            <BrandLockup />
          </Link>
        }
        tools={<HomeTools />}
      />
      <div className="min-h-0 flex-1 overflow-auto">
        <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-8 px-4 pt-8 pb-16 sm:px-6">
          {nextLesson === undefined ? (
            <ContinueCard
              eyebrow={home.allDone}
              title={home.allDoneTitle}
              meta={home.lessonCount(course.lessons.length)}
              keys={[]}
              actions={null}
            />
          ) : (
            <ContinueCard
              eyebrow={
                completed.length > 0 ? home.continueFrom : home.startHere
              }
              title={nextLesson.title[language]}
              meta={`${home.lesson(lessonNumberLabel(course, nextLesson.id))} · ${nextStage?.title[language] ?? ""}`}
              keys={nextLesson.kind === "learn" ? nextLesson.newChars : []}
              actions={
                <>
                  <Button
                    asChild
                    className="h-12 rounded-xl px-6 text-base font-bold"
                  >
                    <Link href={`/lesson/${nextLesson.id}`}>
                      {home.start}
                      <ChevronLeft
                        className="size-[18px] ltr:-scale-x-100"
                        strokeWidth={2.4}
                      />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="ghost"
                    className="h-12 rounded-xl px-4 text-[15px] font-semibold"
                  >
                    <a href={`#${firstStageId}`}>{home.allLessons}</a>
                  </Button>
                </>
              }
            />
          )}
          <StageChips
            stages={course.stages.map((stage) => ({
              id: stage.id,
              title: stage.title[language],
            }))}
            activeId={nextStage?.id}
          />
          {course.stages.map((stage) => {
            const doneInStage = stage.lessons.filter(
              (lesson) => starsOf(progress, lesson) > 0,
            ).length;
            return (
              <StageSection
                key={stage.id}
                id={stage.id}
                title={stage.title[language]}
                summary={stage.summary[language]}
                count={ofTotal(doneInStage, stage.lessons.length)}
              >
                {stage.lessons.map((lesson) => {
                  const state = tileState(
                    course,
                    lesson,
                    progress,
                    nextLesson?.id,
                  );
                  const number = lessonNumberLabel(course, lesson.id);
                  const face = (
                    <LessonTileFace
                      lesson={lesson}
                      number={number}
                      state={state}
                    />
                  );
                  const label = `${home.lesson(number)}: ${lesson.title[language]}`;
                  if (state === "locked") {
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        aria-label={label}
                        className={tileClass(state)}
                        onClick={() => setSkipTarget(lesson)}
                      >
                        {face}
                      </button>
                    );
                  }
                  return (
                    <Link
                      key={lesson.id}
                      href={`/lesson/${lesson.id}`}
                      aria-label={label}
                      className={tileClass(state)}
                    >
                      {face}
                    </Link>
                  );
                })}
              </StageSection>
            );
          })}
        </div>
      </div>
    </div>
  );
}
