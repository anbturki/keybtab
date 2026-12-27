export const KEY_PITCH = 64;
export const KEY_GAP = 4;
export const FRAME_PADDING = 24;

interface PhysicalKey {
  code: string;
  width: number;
}

const LETTER_ROW_TOP = [
  "KeyQ",
  "KeyW",
  "KeyE",
  "KeyR",
  "KeyT",
  "KeyY",
  "KeyU",
  "KeyI",
  "KeyO",
  "KeyP",
  "BracketLeft",
  "BracketRight",
];
const LETTER_ROW_HOME = [
  "KeyA",
  "KeyS",
  "KeyD",
  "KeyF",
  "KeyG",
  "KeyH",
  "KeyJ",
  "KeyK",
  "KeyL",
  "Semicolon",
  "Quote",
];
const LETTER_ROW_BOTTOM = [
  "KeyZ",
  "KeyX",
  "KeyC",
  "KeyV",
  "KeyB",
  "KeyN",
  "KeyM",
  "Comma",
  "Period",
  "Slash",
];
const NUMBER_ROW = [
  "Backquote",
  "Digit1",
  "Digit2",
  "Digit3",
  "Digit4",
  "Digit5",
  "Digit6",
  "Digit7",
  "Digit8",
  "Digit9",
  "Digit0",
  "Minus",
  "Equal",
];

function unit(codes: readonly string[]): PhysicalKey[] {
  return codes.map((code) => ({ code, width: 1 }));
}

const PHYSICAL_ROWS: readonly (readonly PhysicalKey[])[] = [
  [...unit(NUMBER_ROW), { code: "Backspace", width: 2 }],
  [
    { code: "Tab", width: 1.5 },
    ...unit(LETTER_ROW_TOP),
    { code: "Backslash", width: 1.5 },
  ],
  [
    { code: "CapsLock", width: 1.75 },
    ...unit(LETTER_ROW_HOME),
    { code: "Enter", width: 2.25 },
  ],
  [
    { code: "ShiftLeft", width: 2.25 },
    ...unit(LETTER_ROW_BOTTOM),
    { code: "ShiftRight", width: 2.75 },
  ],
  [{ code: "Space", width: 6.25 }],
];

const SPACE_ROW_OFFSET = 3.9;

export interface KeyRect {
  code: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

function buildRects(): KeyRect[] {
  const rects: KeyRect[] = [];
  PHYSICAL_ROWS.forEach((row, rowIndex) => {
    let cursor = rowIndex === PHYSICAL_ROWS.length - 1 ? SPACE_ROW_OFFSET : 0;
    for (const physical of row) {
      rects.push({
        code: physical.code,
        x: FRAME_PADDING + cursor * KEY_PITCH,
        y: FRAME_PADDING + rowIndex * KEY_PITCH,
        width: physical.width * KEY_PITCH - KEY_GAP,
        height: KEY_PITCH - KEY_GAP,
      });
      cursor += physical.width;
    }
  });
  return rects;
}

export const KEY_RECTS: readonly KeyRect[] = buildRects();

export const KEYBOARD_WIDTH = FRAME_PADDING * 2 + 15 * KEY_PITCH - KEY_GAP;
export const KEYBOARD_HEIGHT =
  FRAME_PADDING * 2 + PHYSICAL_ROWS.length * KEY_PITCH - KEY_GAP;
export const SCENE_HEIGHT = 650;

const rectByCode = new Map(KEY_RECTS.map((rect) => [rect.code, rect]));

export function rectForCode(code: string): KeyRect | undefined {
  return rectByCode.get(code);
}

export interface Point {
  x: number;
  y: number;
}

export function centerOf(code: string): Point {
  const rect = rectByCode.get(code);
  if (rect === undefined) {
    throw new Error(`No key rect for ${code}`);
  }
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}
