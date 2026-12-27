import {
  applyKeyPress,
  createTypingState,
  isFinished,
  type KeyPress,
  summarize,
  type TypingResult,
  type TypingState,
} from "./engine";

export const SCREEN_KINDS = [
  "intro",
  "good-job",
  "zones",
  "posture",
  "type",
] as const;
export type ScreenKind = (typeof SCREEN_KINDS)[number];

export interface Screen {
  kind: ScreenKind;
  text: string;
  chars: readonly string[];
}

export interface SessionState {
  screens: readonly Screen[];
  index: number;
  typing: TypingState;
  completed: readonly TypingState[];
  lastKeyWasError: boolean;
  keyCount: number;
  skipped: boolean;
  finishedAt: number | undefined;
}

export type SessionEvent =
  | { type: "restart" }
  | { type: "next" }
  | { type: "previous" }
  | { type: "skip"; at: number }
  | { type: "time-up"; at: number }
  | { type: "key"; press: KeyPress };

export const LEAD_IN_KINDS = ["zones", "posture"] as const;
export type LeadInKind = (typeof LEAD_IN_KINDS)[number];

const CONTINUE_CODE = "Space";
const TYPABLE_KINDS: ReadonlySet<ScreenKind> = new Set(["intro", "type"]);

export function buildScreens(
  steps: readonly string[],
  newChars: readonly string[],
  leadIn?: LeadInKind,
): Screen[] {
  const leadIns: Screen[] =
    leadIn === undefined ? [] : [{ kind: leadIn, text: "", chars: [] }];
  const intros: Screen[] = newChars.map((char) => ({
    kind: "intro",
    text: char,
    chars: [char],
  }));
  const goodJob: Screen[] =
    newChars.length > 0
      ? [{ kind: "good-job", text: "", chars: newChars }]
      : [];
  const typing: Screen[] = steps.map((text) => ({
    kind: "type",
    text,
    chars: [],
  }));
  return [...leadIns, ...intros, ...goodJob, ...typing];
}

function typingFor(screens: readonly Screen[], index: number): TypingState {
  return createTypingState(screens[index]?.text ?? "");
}

export function createSession(screens: readonly Screen[]): SessionState {
  return {
    screens,
    index: 0,
    typing: typingFor(screens, 0),
    completed: [],
    lastKeyWasError: false,
    keyCount: 0,
    skipped: false,
    finishedAt: undefined,
  };
}

export function isResult(state: SessionState): boolean {
  return state.index >= state.screens.length;
}

function moveTo(
  state: SessionState,
  index: number,
  completed: readonly TypingState[],
  at: number | undefined,
): SessionState {
  const clamped = Math.max(0, index);
  return {
    ...state,
    index: clamped,
    typing: typingFor(state.screens, clamped),
    completed,
    lastKeyWasError: false,
    finishedAt: clamped >= state.screens.length ? at : state.finishedAt,
  };
}

function handleKey(state: SessionState, press: KeyPress): SessionState {
  const screen = state.screens[state.index];
  if (screen === undefined || !TYPABLE_KINDS.has(screen.kind)) {
    return state;
  }
  const typing = applyKeyPress(state.typing, press);
  if (typing === state.typing) {
    return state;
  }
  if (!isFinished(typing)) {
    return {
      ...state,
      typing,
      keyCount: state.keyCount + 1,
      lastKeyWasError: typing.index === state.typing.index,
    };
  }
  const completed =
    screen.kind === "type" ? [...state.completed, typing] : state.completed;
  return {
    ...moveTo(state, state.index + 1, completed, press.at),
    keyCount: state.keyCount + 1,
  };
}

export function sessionReducer(
  state: SessionState,
  event: SessionEvent,
): SessionState {
  switch (event.type) {
    case "restart":
      return createSession(state.screens);
    case "previous":
      return isResult(state)
        ? state
        : moveTo(state, state.index - 1, state.completed, undefined);
    case "next": {
      const screen = state.screens[state.index];
      if (screen === undefined || screen.kind === "type") {
        return state;
      }
      return moveTo(state, state.index + 1, state.completed, undefined);
    }
    case "skip": {
      if (isResult(state)) {
        return state;
      }
      const skippedTyping = state.screens[state.index]?.kind === "type";
      const next = moveTo(state, state.index + 1, state.completed, event.at);
      return skippedTyping ? { ...next, skipped: true } : next;
    }
    case "time-up": {
      if (isResult(state)) {
        return state;
      }
      const isTyping = state.screens[state.index]?.kind === "type";
      const completed = isTyping
        ? [...state.completed, state.typing]
        : state.completed;
      return moveTo(state, state.screens.length, completed, event.at);
    }
    case "key": {
      const screen = state.screens[state.index];
      const continues =
        event.press.code === CONTINUE_CODE &&
        screen !== undefined &&
        !TYPABLE_KINDS.has(screen.kind);
      if (continues) {
        return moveTo(state, state.index + 1, state.completed, undefined);
      }
      return handleKey(state, event.press);
    }
  }
}

export function progressOf(state: SessionState): number {
  if (state.screens.length === 0) {
    return 1;
  }
  const length = state.typing.text.length;
  const inScreen = length === 0 ? 0 : state.typing.index / length;
  return Math.min(1, (state.index + inScreen) / state.screens.length);
}

export function combineResults(
  completed: readonly TypingState[],
  now: number,
): TypingResult {
  const parts = completed.map((state) => summarize(state, now));
  const chars = completed.reduce((sum, state) => sum + state.index, 0);
  const keystrokes = completed.reduce(
    (sum, state) => sum + state.keystrokes,
    0,
  );
  const errors = completed.reduce((sum, state) => sum + state.errors, 0);
  const seconds = Math.max(
    parts.reduce((sum, part) => sum + part.seconds, 0),
    1,
  );
  const missedChars: Record<string, number> = {};
  for (const state of completed) {
    for (const [char, count] of Object.entries(state.missedChars)) {
      missedChars[char] = (missedChars[char] ?? 0) + count;
    }
  }
  const accuracy =
    keystrokes === 0
      ? 100
      : Math.max(0, Math.round(((keystrokes - errors) / keystrokes) * 100));
  return {
    accuracy,
    wpm: Math.round(chars / 5 / (seconds / 60)),
    seconds,
    errors,
    missedChars,
  };
}
