import Link from "next/link";
import { KeyHint, ResultCard } from "@/components/lesson-ui/outcomes";
import { resultMessage } from "@/components/typing/lesson-result";
import { useEnterToGo } from "@/components/typing/use-enter-to-go";
import { Button } from "@/components/ui/button";
import { useMessages } from "@/lib/settings/store";

const BUTTON_CLASS = "h-[50px] rounded-xl text-base font-bold";

interface GameResultProps {
  stars: number;
  popped: number;
  total: number;
  missed: number;
  errors: number;
  nextLessonId: string | undefined;
  onRetry: () => void;
}

export function GameResult({
  stars,
  popped,
  total,
  missed,
  errors,
  nextLessonId,
  onRetry,
}: GameResultProps) {
  const messages = useMessages();
  const { game, result } = messages;
  const passed = stars > 0;
  const nextHref =
    passed && nextLessonId !== undefined
      ? `/lesson/${nextLessonId}`
      : undefined;
  useEnterToGo(nextHref);
  return (
    <div className="flex flex-1 items-center justify-center py-6">
      <ResultCard
        stars={stars}
        title={passed ? messages.wellDone : messages.tryAgain}
        message={resultMessage(stars, result)}
        stats={[
          { label: game.popped, value: `${popped}/${total}` },
          { label: game.missed, value: String(missed) },
          { label: game.errors, value: String(errors) },
        ]}
        missed={[]}
        actions={
          <>
            {nextHref === undefined ? null : (
              <Button asChild className={BUTTON_CLASS}>
                <Link href={nextHref}>{result.nextLesson}</Link>
              </Button>
            )}
            <Button
              variant={passed ? "outline" : "default"}
              className={BUTTON_CLASS}
              onClick={onRetry}
            >
              {game.playAgain}
            </Button>
            <Button variant="ghost" asChild className="h-10 rounded-xl">
              <Link href="/">{result.lessonList}</Link>
            </Button>
            {nextHref === undefined ? null : (
              <span className="flex justify-center">
                <KeyHint keyLabel="Enter" action={messages.toNextLesson} />
              </span>
            )}
          </>
        }
      />
    </div>
  );
}
