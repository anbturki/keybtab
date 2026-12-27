import { useEffect, useReducer } from "react";
import { type KeyDef, keyForCode, strokeForChar } from "@/lib/keyboard/layout";
import { PRACTICE_WORDS } from "./words";

const SPACE = " ";
const RELEASE_AFTER_MS = 160;

interface Practice {
  word: number;
  typed: number;
  pressed: KeyDef | undefined;
  wrong: boolean;
}

const START: Practice = {
  word: 0,
  typed: 0,
  pressed: undefined,
  wrong: false,
};

type Action = { type: "press"; key: KeyDef } | { type: "release" };

function wordAt(index: number) {
  return PRACTICE_WORDS[index % PRACTICE_WORDS.length] ?? PRACTICE_WORDS[0];
}

function expectedChar({ word, typed }: Practice): string {
  return wordAt(word).arabic[typed] ?? SPACE;
}

function reduce(state: Practice, action: Action): Practice {
  if (action.type === "release") {
    return { ...state, pressed: undefined };
  }
  const expected = expectedChar(state);
  if (action.key.base !== expected) {
    return { ...state, pressed: action.key, wrong: true };
  }
  if (expected === SPACE) {
    return {
      word: state.word + 1,
      typed: 0,
      pressed: action.key,
      wrong: false,
    };
  }
  return {
    ...state,
    typed: state.typed + 1,
    pressed: action.key,
    wrong: false,
  };
}

function isInside(event: KeyboardEvent, selector: string): boolean {
  return (
    event.target instanceof Element && event.target.closest(selector) !== null
  );
}

function isForSomethingElse(event: KeyboardEvent): boolean {
  const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
  const isTyping = isInside(event, "input, select, textarea, [role=dialog]");
  const isPressing = event.code === "Space" && isInside(event, "a, button");
  return hasModifier || isTyping || isPressing;
}

/** The practice listens to the whole page while its keyboard is on screen. */
export function usePractice(isOnScreen: boolean) {
  const [state, dispatch] = useReducer(reduce, START);
  const expected = expectedChar(state);

  useEffect(() => {
    if (!isOnScreen) {
      return;
    }
    function onKeyDown(event: KeyboardEvent) {
      const key = keyForCode(event.code);
      const wouldScroll = event.code === "Space" && expected !== SPACE;
      if (key === undefined || wouldScroll || isForSomethingElse(event)) {
        return;
      }
      event.preventDefault();
      if (!event.repeat) {
        dispatch({ type: "press", key });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOnScreen, expected]);

  useEffect(() => {
    if (state.pressed === undefined) {
      return;
    }
    const timer = setTimeout(
      () => dispatch({ type: "release" }),
      RELEASE_AFTER_MS,
    );
    return () => clearTimeout(timer);
  }, [state]);

  return {
    word: wordAt(state.word),
    typed: state.typed,
    pressed: state.pressed,
    wrong: state.wrong,
    next: strokeForChar(expected)?.key,
    press: (key: KeyDef) => dispatch({ type: "press", key }),
  };
}
