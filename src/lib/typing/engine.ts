import { charsForKeyEvent } from "@/lib/keyboard/layout";

export interface TypingState {
  text: string;
  index: number;
  keystrokes: number;
  errors: number;
  startedAt: number | undefined;
  lastAt: number | undefined;
  finishedAt: number | undefined;
  missedChars: Readonly<Record<string, number>>;
}

export interface KeyPress {
  code: string;
  shift: boolean;
  at: number;
}

export interface TypingResult {
  accuracy: number;
  wpm: number;
  seconds: number;
  errors: number;
  missedChars: Readonly<Record<string, number>>;
}

const CHARS_PER_WORD = 5;

export function createTypingState(text: string): TypingState {
  return {
    text,
    index: 0,
    keystrokes: 0,
    errors: 0,
    startedAt: undefined,
    lastAt: undefined,
    finishedAt: undefined,
    missedChars: {},
  };
}

export function isFinished(state: TypingState): boolean {
  return state.index >= state.text.length;
}

export function applyKeyPress(
  state: TypingState,
  press: KeyPress,
): TypingState {
  if (isFinished(state)) {
    return state;
  }
  const produced = charsForKeyEvent(press.code, press.shift);
  if (produced === undefined) {
    return state;
  }

  const startedAt = state.startedAt ?? press.at;
  const keystrokes = state.keystrokes + 1;
  const matches = state.text.startsWith(produced, state.index);

  if (!matches) {
    const expected = state.text[state.index];
    return {
      ...state,
      startedAt,
      lastAt: press.at,
      keystrokes,
      errors: state.errors + 1,
      missedChars: {
        ...state.missedChars,
        [expected]: (state.missedChars[expected] ?? 0) + 1,
      },
    };
  }

  const index = state.index + produced.length;
  const finishedAt = index >= state.text.length ? press.at : undefined;
  return {
    ...state,
    startedAt,
    lastAt: press.at,
    keystrokes,
    index,
    finishedAt,
  };
}

export function summarize(state: TypingState, now: number): TypingResult {
  const end = state.finishedAt ?? now;
  const start = state.startedAt ?? end;
  const seconds = Math.max((end - start) / 1000, 1);
  const accuracy =
    state.keystrokes === 0
      ? 100
      : Math.max(
          0,
          Math.round(
            ((state.keystrokes - state.errors) / state.keystrokes) * 100,
          ),
        );
  const wpm = Math.round(state.index / CHARS_PER_WORD / (seconds / 60));
  return {
    accuracy,
    wpm,
    seconds: Math.round(seconds),
    errors: state.errors,
    missedChars: state.missedChars,
  };
}

export interface LiveStats {
  wpm: number;
  accuracy: number;
}

export function liveStats(state: TypingState): LiveStats {
  if (state.startedAt === undefined || state.lastAt === undefined) {
    return { wpm: 0, accuracy: 100 };
  }
  const minutes = Math.max(state.lastAt - state.startedAt, 1000) / 60000;
  const accuracy = Math.round(
    ((state.keystrokes - state.errors) / state.keystrokes) * 100,
  );
  return { wpm: Math.round(state.index / CHARS_PER_WORD / minutes), accuracy };
}
