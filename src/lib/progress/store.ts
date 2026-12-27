import { type Course, targetFor } from "@/lib/lessons/course";
import type { Lesson } from "@/lib/lessons/types";
import { pageSettings } from "@/lib/settings/page-settings";
import { createJsonStore } from "@/lib/storage/json-store";
import type { TypingResult } from "@/lib/typing/engine";

export const STORAGE_KEY = "ar-writer.progress.v1";
export const MAX_STARS = 3;

export interface LessonProgress {
  stars: number;
  bestWpm: number;
  bestAccuracy: number;
  attempts: number;
}

export type ProgressMap = Readonly<Record<string, LessonProgress>>;

const EMPTY_PROGRESS: ProgressMap = {};
const store = createJsonStore<ProgressMap>(STORAGE_KEY, EMPTY_PROGRESS);

export const useProgress = store.useValue;

export function starsFor(result: TypingResult, lesson: Lesson): number {
  const settings = pageSettings();
  const target = targetFor(lesson, settings);
  if (result.accuracy < target.accuracy) {
    return 0;
  }
  const isPrecise = result.accuracy >= settings.goals.topAccuracy;
  if (isPrecise && result.wpm >= target.wpm) {
    return MAX_STARS;
  }
  if (result.wpm >= Math.ceil(target.wpm / 2)) {
    return 2;
  }
  return 1;
}

export function recordResult(lesson: Lesson, result: TypingResult): number {
  const progress = store.read();
  const previous = progress[lesson.id];
  const stars = starsFor(result, lesson);
  const next: LessonProgress = {
    stars: Math.max(previous?.stars ?? 0, stars),
    bestWpm: Math.max(previous?.bestWpm ?? 0, result.wpm),
    bestAccuracy: Math.max(previous?.bestAccuracy ?? 0, result.accuracy),
    attempts: (previous?.attempts ?? 0) + 1,
  };
  store.write({ ...progress, [lesson.id]: next });
  return stars;
}

export function recordStars(
  lesson: Lesson,
  stars: number,
  accuracy: number,
): void {
  const progress = store.read();
  const previous = progress[lesson.id];
  store.write({
    ...progress,
    [lesson.id]: {
      stars: Math.max(previous?.stars ?? 0, stars),
      bestWpm: previous?.bestWpm ?? 0,
      bestAccuracy: Math.max(previous?.bestAccuracy ?? 0, accuracy),
      attempts: (previous?.attempts ?? 0) + 1,
    },
  });
}

export const resetProgress = store.clear;

export function isUnlocked(
  course: Course,
  lessonId: string,
  progress: ProgressMap,
): boolean {
  const index = course.lessons.findIndex((lesson) => lesson.id === lessonId);
  const furthestDone = course.lessons.reduce(
    (furthest, lesson, position) =>
      (progress[lesson.id]?.stars ?? 0) > 0 ? position : furthest,
    -1,
  );
  return index <= furthestDone + 1;
}
