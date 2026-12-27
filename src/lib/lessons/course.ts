import type { Settings } from "@/lib/settings/schema";
import { CURRICULUM } from "./curriculum";
import type { Lesson, LessonTarget, Stage } from "./types";

const POSTURE_TARGET: LessonTarget = { accuracy: 80, wpm: 5 };

export interface Course {
  stages: readonly Stage[];
  lessons: readonly Lesson[];
}

function isOffered(lesson: Lesson, { course }: Settings): boolean {
  const isGameOff = lesson.kind === "play" && !course.games.includes(lesson.id);
  return !isGameOff && !course.hiddenLessons.includes(lesson.id);
}

function buildCourse(settings: Settings): Course {
  const stages = CURRICULUM.filter((stage) =>
    settings.course.stages.includes(stage.id),
  )
    .map((stage) => ({
      ...stage,
      lessons: stage.lessons.filter((lesson) => isOffered(lesson, settings)),
    }))
    .filter((stage) => stage.lessons.length > 0);
  return { stages, lessons: stages.flatMap((stage) => stage.lessons) };
}

const courses = new WeakMap<Settings, Course>();

export function courseFor(settings: Settings): Course {
  const known = courses.get(settings);
  if (known !== undefined) {
    return known;
  }
  const course = buildCourse(settings);
  courses.set(settings, course);
  return course;
}

export function lessonNumberLabel(course: Course, lessonId: string): string {
  const index = course.lessons.findIndex((lesson) => lesson.id === lessonId);
  return String(index + 1).padStart(2, "0");
}

export function targetFor(lesson: Lesson, { goals }: Settings): LessonTarget {
  if (lesson.kind === "posture") {
    return POSTURE_TARGET;
  }
  if (lesson.kind === "test") {
    return {
      accuracy: goals.testAccuracy,
      wpm: goals.testStartSpeed + (lesson.order - 1) * goals.testSpeedStep,
    };
  }
  const extraWords = Math.floor(lesson.order / goals.lessonsPerExtraWord);
  return {
    accuracy: goals.accuracy,
    wpm: Math.min(goals.startSpeed + extraWords, goals.topSpeed),
  };
}
