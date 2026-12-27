import { Keycap, Tag } from "@/components/lesson-ui/primitives";
import type { Messages } from "@/lib/i18n/messages";
import type { KeyStroke } from "@/lib/keyboard/layout";
import { displayChar } from "@/lib/lessons/display";
import { useMessages } from "@/lib/settings/store";

const SPACE = " ";

interface KeyIntroProps {
  char: string;
  stroke: KeyStroke | undefined;
}

function fingerText(
  stroke: KeyStroke | undefined,
  { lesson, fingers }: Messages,
): string {
  if (stroke === undefined) {
    return "";
  }
  const shift = stroke.shift ? ` ${lesson.withShift}` : "";
  return `${lesson.withFinger(fingers[stroke.key.finger])}${shift}`;
}

export function KeyIntro({ char, stroke }: KeyIntroProps) {
  const messages = useMessages();
  const { lesson } = messages;
  const isSpace = char === SPACE;
  return (
    <div className="flex shrink-0 flex-col items-center gap-3.5 px-6 text-center">
      <Tag>{lesson.newKey}</Tag>
      <p className="flex flex-wrap items-center justify-center gap-3.5 text-[32px] text-ink-prompt">
        <span>{isSpace ? messages.press : lesson.typeKey}</span>
        <Keycap size={isSpace ? "wide" : "md"}>
          {displayChar(char, messages.spaceKey)}
        </Keycap>
        <span>{fingerText(stroke, messages)}</span>
      </p>
      <p className="text-ink-soft text-base">
        {isSpace ? lesson.spaceHint : lesson.keyHint}
      </p>
    </div>
  );
}
