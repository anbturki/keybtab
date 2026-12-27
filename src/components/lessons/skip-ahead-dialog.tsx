"use client";

import { Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Lesson } from "@/lib/lessons/types";
import { useDirection, useMessages } from "@/lib/settings/store";

interface SkipAheadDialogProps {
  lesson: Lesson | undefined;
  onClose: () => void;
}

export function SkipAheadDialog({ lesson, onClose }: SkipAheadDialogProps) {
  const router = useRouter();
  const direction = useDirection();
  const { skipAhead } = useMessages();

  function skip() {
    if (lesson !== undefined) {
      router.push(`/lesson/${lesson.id}`);
    }
  }

  return (
    <Dialog
      open={lesson !== undefined}
      onOpenChange={(open) => (open ? undefined : onClose())}
    >
      <DialogContent
        className="gap-8 p-10 text-center sm:max-w-2xl"
        dir={direction}
      >
        <DialogHeader className="items-center gap-6 text-center">
          <span className="bg-muted flex size-[120px] items-center justify-center rounded-3xl">
            <Lock className="size-10" />
          </span>
          <DialogTitle className="text-3xl font-bold">
            {skipAhead.title}
          </DialogTitle>
          <DialogDescription className="text-ink text-xl leading-relaxed">
            {skipAhead.body}
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-center gap-4">
          <Button
            variant="outline"
            size="lg"
            className="rounded-full px-8 text-lg"
            onClick={onClose}
          >
            {skipAhead.cancel}
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="rounded-full px-8 text-lg"
            onClick={skip}
          >
            {skipAhead.confirm}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
