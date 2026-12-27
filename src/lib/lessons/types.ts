import type { Localized } from "@/lib/i18n/languages";

export const LESSON_KINDS = [
  "learn",
  "space",
  "review",
  "practice",
  "summary",
  "hand",
  "words",
  "sentences",
  "test",
  "posture",
  "play",
  "video",
] as const;
export type LessonKind = (typeof LESSON_KINDS)[number];

export interface LessonTarget {
  accuracy: number;
  wpm: number;
}

export interface Lesson {
  id: string;
  stageId: string;
  title: Localized;
  kind: LessonKind;
  newChars: readonly string[];
  knownChars: readonly string[];
  steps: readonly string[];
  gameChars?: readonly string[];
  order: number;
}

export interface Stage {
  id: string;
  title: Localized;
  summary: Localized;
  lessons: readonly Lesson[];
}
