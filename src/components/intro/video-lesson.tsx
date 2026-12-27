"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ChapterStrip } from "@/components/intro/chapter-strip";
import { LessonFrame } from "@/components/lesson-ui/lesson-frame";
import { LessonFooter } from "@/components/typing/lesson-footer";
import { LessonHeader } from "@/components/typing/lesson-header";
import {
  ANALYTICS_EVENTS,
  track,
  type VideoFinish,
} from "@/lib/analytics/posthog";
import { LANGUAGE_NAMES } from "@/lib/i18n/languages";
import type { Lesson } from "@/lib/lessons/types";
import { recordStars } from "@/lib/progress/store";
import type { IntroVideo } from "@/lib/settings/schema";
import { useMessages } from "@/lib/settings/store";

const FULL_MARKS = { stars: 3, accuracy: 100 } as const;
const VIDEO_STYLE = {
  aspectRatio: "16 / 9",
  width: "min(100cqw, calc(100cqh * 16 / 9))",
} as const;

interface VideoLessonProps {
  lesson: Lesson;
  intro: IntroVideo;
  nextLessonId: string | undefined;
  previousLessonId: string | undefined;
}

export function VideoLesson({
  lesson,
  intro,
  nextLessonId,
  previousLessonId,
}: VideoLessonProps) {
  const router = useRouter();
  const messages = useMessages();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [watched, setWatched] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [length, setLength] = useState(0);

  function finish(how: VideoFinish) {
    recordStars(lesson, FULL_MARKS.stars, FULL_MARKS.accuracy);
    track(ANALYTICS_EVENTS.videoFinished, {
      lesson_id: lesson.id,
      how,
      watched_seconds: Math.round(seconds),
    });
  }

  function markWatched() {
    setWatched(true);
    finish("ended");
  }

  function jumpTo(target: number) {
    const video = videoRef.current;
    if (video === null) {
      return;
    }
    video.currentTime = target;
    void video.play();
  }

  function goNext() {
    finish("continued");
    if (nextLessonId !== undefined) {
      router.push(`/lesson/${nextLessonId}`);
    }
  }

  const played = length === 0 ? 0 : seconds / length;

  return (
    <LessonFrame
      header={<LessonHeader lesson={lesson} onRestart={() => jumpTo(0)} />}
      footer={
        <LessonFooter
          label={watched ? messages.intro.watched : messages.intro.short}
          progress={watched ? 1 : played}
          canGoBack={previousLessonId !== undefined}
          canGoNext={nextLessonId !== undefined}
          action={watched ? "continue" : "skip"}
          onPrevious={() => router.push(`/lesson/${previousLessonId}`)}
          onNext={goNext}
        />
      }
      className="gap-4 p-6"
    >
      <div
        className="flex min-h-0 w-full flex-1 items-center justify-center"
        style={{ containerType: "size" }}
      >
        <video
          ref={videoRef}
          src={intro.video}
          poster={intro.poster ?? undefined}
          controls
          playsInline
          preload="metadata"
          onEnded={markWatched}
          onLoadedMetadata={(event) => setLength(event.currentTarget.duration)}
          onTimeUpdate={(event) => setSeconds(event.currentTarget.currentTime)}
          className="border-line bg-surface rounded-2xl border shadow-[0_18px_40px_rgba(31,35,40,0.08)]"
          style={VIDEO_STYLE}
        >
          <track
            kind="captions"
            src={intro.captions}
            srcLang="ar"
            label={LANGUAGE_NAMES.ar}
            default
          />
        </video>
      </div>
      <ChapterStrip
        chapters={intro.chapters}
        seconds={seconds}
        onSelect={jumpTo}
      />
    </LessonFrame>
  );
}
