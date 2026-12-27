import { useEffect, useRef, useState } from "react";
import {
  goalReaches,
  HandsKeyboardView,
} from "@/components/keyboard/hands-keyboard-view";
import { FINGER_HOMES, type Reaches } from "@/lib/keyboard/hand-art";
import type { KeyStroke } from "@/lib/keyboard/layout";

const EASE = 0.28;
const SETTLE_DISTANCE = 0.4;

function useEasedReaches(goals: Reaches): Reaches {
  const [reaches, setReaches] = useState(goals);
  const goalsRef = useRef(goals);
  goalsRef.current = goals;
  const currentRef = useRef(goals);
  const signature = FINGER_HOMES.map(
    ({ finger }) =>
      `${Math.round(goals[finger].x)},${Math.round(goals[finger].y)}`,
  ).join("|");

  // biome-ignore lint/correctness/useExhaustiveDependencies: signature is the change key for goals
  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const goal = goalsRef.current;
      const current = currentRef.current;
      const next = {} as Reaches;
      let moving = false;
      for (const { finger } of FINGER_HOMES) {
        const dx = goal[finger].x - current[finger].x;
        const dy = goal[finger].y - current[finger].y;
        if (Math.abs(dx) + Math.abs(dy) < SETTLE_DISTANCE) {
          next[finger] = goal[finger];
        } else {
          next[finger] = {
            x: current[finger].x + dx * EASE,
            y: current[finger].y + dy * EASE,
          };
          moving = true;
        }
      }
      currentRef.current = next;
      setReaches(next);
      if (moving) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [signature]);

  return reaches;
}

interface HandsKeyboardProps {
  target: KeyStroke | undefined;
  labeledCodes: ReadonlySet<string>;
  showHands: boolean;
  zones?: boolean;
  className?: string;
}

export function HandsKeyboard({ target, ...view }: HandsKeyboardProps) {
  const reaches = useEasedReaches(goalReaches(target));
  return <HandsKeyboardView target={target} reaches={reaches} {...view} />;
}
