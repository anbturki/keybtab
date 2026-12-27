import type { ReactNode } from "react";
import {
  LessonTileFace,
  type TileState,
  tileClass,
} from "@/components/lessons/lesson-tile";
import { courseFor, lessonNumberLabel } from "@/lib/lessons/course";
import { DEFAULT_SETTINGS } from "@/lib/settings/schema";
import { Pop } from "../intro/motion";

const COURSE = courseFor(DEFAULT_SETTINGS);

function tileStateAt(index: number): TileState {
  if (index === 0) {
    return "done";
  }
  return index === 1 ? "next" : "open";
}

interface LessonTilesProps {
  ids: readonly string[];
  stagger?: number;
}

export function LessonTiles({ ids, stagger }: LessonTilesProps) {
  const lessons = ids
    .map((id) => COURSE.lessons.find((lesson) => lesson.id === id))
    .filter((lesson) => lesson !== undefined);
  return (
    <div className="mx-auto grid w-[78%] origin-bottom scale-[1.28] grid-cols-3 gap-4">
      {lessons.map((lesson, index) => {
        const tile: ReactNode = (
          <div className={tileClass(tileStateAt(index))}>
            <LessonTileFace
              lesson={lesson}
              number={lessonNumberLabel(COURSE, lesson.id)}
              state={tileStateAt(index)}
            />
          </div>
        );
        if (stagger === undefined) {
          return <div key={lesson.id}>{tile}</div>;
        }
        return (
          <Pop key={lesson.id} delay={index * stagger}>
            {tile}
          </Pop>
        );
      })}
    </div>
  );
}
