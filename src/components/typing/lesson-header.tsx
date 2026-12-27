"use client";

import {
  ChevronRight,
  Hand,
  Keyboard,
  RotateCw,
  Settings,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";
import { LessonBar } from "@/components/lesson-ui/lesson-frame";
import { LookSwitches } from "@/components/settings/look-switches";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { lessonNumberLabel } from "@/lib/lessons/course";
import type { Lesson } from "@/lib/lessons/types";
import {
  isSoundOn,
  updatePreferences,
  usePreferences,
} from "@/lib/preferences/store";
import {
  useCourse,
  useDirection,
  useLanguage,
  useMessages,
} from "@/lib/settings/store";
import { cn } from "@/lib/utils";

const TOOL_CLASS = "size-11 rounded-xl max-sm:size-9";

interface LessonHeaderProps {
  lesson: Lesson;
  onRestart: () => void;
}

function PreferenceRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-6 py-2 text-sm">
      <span>{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
    </div>
  );
}

function LessonTools({ onRestart }: { onRestart: () => void }) {
  const preferences = usePreferences();
  const soundOn = isSoundOn(preferences);
  const direction = useDirection();
  const { tools } = useMessages();
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className={TOOL_CLASS}
        onClick={onRestart}
        aria-label={tools.restart}
      >
        <RotateCw className="size-5" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className={cn(TOOL_CLASS, !preferences.showKeyboard && "opacity-50")}
        onClick={() =>
          updatePreferences({ showKeyboard: !preferences.showKeyboard })
        }
        aria-label={tools.keyboard}
        aria-pressed={preferences.showKeyboard}
      >
        <Keyboard className="size-5" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className={cn(TOOL_CLASS, !preferences.showHands && "opacity-50")}
        onClick={() => updatePreferences({ showHands: !preferences.showHands })}
        aria-label={tools.hands}
        aria-pressed={preferences.showHands}
      >
        <Hand className="size-5" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className={TOOL_CLASS}
        onClick={() =>
          updatePreferences({ keySound: !soundOn, feedbackSound: !soundOn })
        }
        aria-label={tools.sound}
        aria-pressed={soundOn}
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
        <PopoverContent align="end" className="w-72" dir={direction}>
          <PreferenceRow
            label={tools.keyboard}
            checked={preferences.showKeyboard}
            onChange={(showKeyboard) => updatePreferences({ showKeyboard })}
          />
          <PreferenceRow
            label={tools.hands}
            checked={preferences.showHands}
            onChange={(showHands) => updatePreferences({ showHands })}
          />
          <PreferenceRow
            label={tools.keySound}
            checked={preferences.keySound}
            onChange={(keySound) => updatePreferences({ keySound })}
          />
          <PreferenceRow
            label={tools.feedbackSound}
            checked={preferences.feedbackSound}
            onChange={(feedbackSound) => updatePreferences({ feedbackSound })}
          />
          <div className="flex items-center justify-between gap-4 py-2 text-sm">
            <span>{tools.layout}</span>
            <span className="rounded-md border px-3 py-1.5">
              {tools.layoutName}
            </span>
          </div>
          <LookSwitches />
        </PopoverContent>
      </Popover>
    </>
  );
}

export function LessonHeader({ lesson, onRestart }: LessonHeaderProps) {
  const course = useCourse();
  const language = useLanguage();
  const { tools } = useMessages();
  return (
    <LessonBar
      number={lessonNumberLabel(course, lesson.id)}
      title={lesson.title[language]}
      back={
        <Button
          variant="ghost"
          size="icon"
          className={TOOL_CLASS}
          asChild
          aria-label={tools.back}
        >
          <Link href="/">
            <ChevronRight className="size-6 ltr:-scale-x-100" />
          </Link>
        </Button>
      }
      tools={<LessonTools onRestart={onRestart} />}
    />
  );
}
