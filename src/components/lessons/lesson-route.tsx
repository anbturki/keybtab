"use client";

import Link from "next/link";
import { BalloonGame } from "@/components/games/balloon-game";
import { IntroLesson } from "@/components/intro/intro-lesson";
import { VideoLesson } from "@/components/intro/video-lesson";
import { LessonPlayer } from "@/components/typing/lesson-player";
import { Button } from "@/components/ui/button";
import { useCourse, useMessages, useSettings } from "@/lib/settings/store";

export function LessonRoute({ id }: { id: string }) {
  const { lessons } = useCourse();
  const { introVideo } = useSettings();
  const index = lessons.findIndex((lesson) => lesson.id === id);
  const lesson = lessons[index];
  if (lesson === undefined) {
    return <MissingLesson />;
  }
  const props = {
    lesson,
    nextLessonId: lessons[index + 1]?.id,
    previousLessonId: lessons[index - 1]?.id,
  };
  if (lesson.kind === "video") {
    return introVideo === null ? (
      <IntroLesson key={id} {...props} />
    ) : (
      <VideoLesson key={id} {...props} intro={introVideo} />
    );
  }
  if (lesson.kind === "play") {
    return <BalloonGame key={id} {...props} />;
  }
  return <LessonPlayer key={id} {...props} />;
}

function MissingLesson() {
  const { lesson, result } = useMessages();
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4">
      <p className="text-ink-soft text-lg">{lesson.unavailable}</p>
      <Button asChild>
        <Link href="/">{result.lessonList}</Link>
      </Button>
    </div>
  );
}
