export const FINGERS = [
  "left-pinky",
  "left-ring",
  "left-middle",
  "left-index",
  "right-index",
  "right-middle",
  "right-ring",
  "right-pinky",
  "thumb",
] as const;
export type Finger = (typeof FINGERS)[number];

export const KEY_ROWS = ["number", "top", "home", "bottom", "space"] as const;
export type KeyRow = (typeof KEY_ROWS)[number];

export interface KeyDef {
  code: string;
  label: string;
  base: string;
  shift: string;
  finger: Finger;
  row: KeyRow;
  width: number;
}

function key(
  code: string,
  label: string,
  base: string,
  shift: string,
  finger: Finger,
  row: KeyRow,
  width = 1,
): KeyDef {
  return { code, label, base, shift, finger, row, width };
}

export const ARABIC_101_ROWS: readonly (readonly KeyDef[])[] = [
  [
    key("Backquote", "`", "ذ", "ّ", "left-pinky", "number"),
    key("Digit1", "1", "1", "!", "left-pinky", "number"),
    key("Digit2", "2", "2", "@", "left-ring", "number"),
    key("Digit3", "3", "3", "#", "left-middle", "number"),
    key("Digit4", "4", "4", "$", "left-index", "number"),
    key("Digit5", "5", "5", "%", "left-index", "number"),
    key("Digit6", "6", "6", "^", "right-index", "number"),
    key("Digit7", "7", "7", "&", "right-index", "number"),
    key("Digit8", "8", "8", "*", "right-middle", "number"),
    key("Digit9", "9", "9", ")", "right-ring", "number"),
    key("Digit0", "0", "0", "(", "right-pinky", "number"),
    key("Minus", "-", "-", "_", "right-pinky", "number"),
    key("Equal", "=", "=", "+", "right-pinky", "number"),
  ],
  [
    key("KeyQ", "Q", "ض", "َ", "left-pinky", "top"),
    key("KeyW", "W", "ص", "ً", "left-ring", "top"),
    key("KeyE", "E", "ث", "ُ", "left-middle", "top"),
    key("KeyR", "R", "ق", "ٌ", "left-index", "top"),
    key("KeyT", "T", "ف", "لإ", "left-index", "top"),
    key("KeyY", "Y", "غ", "إ", "right-index", "top"),
    key("KeyU", "U", "ع", "‘", "right-index", "top"),
    key("KeyI", "I", "ه", "÷", "right-middle", "top"),
    key("KeyO", "O", "خ", "×", "right-ring", "top"),
    key("KeyP", "P", "ح", "؛", "right-pinky", "top"),
    key("BracketLeft", "[", "ج", "<", "right-pinky", "top"),
    key("BracketRight", "]", "د", ">", "right-pinky", "top"),
  ],
  [
    key("KeyA", "A", "ش", "ِ", "left-pinky", "home"),
    key("KeyS", "S", "س", "ٍ", "left-ring", "home"),
    key("KeyD", "D", "ي", "]", "left-middle", "home"),
    key("KeyF", "F", "ب", "[", "left-index", "home"),
    key("KeyG", "G", "ل", "لأ", "left-index", "home"),
    key("KeyH", "H", "ا", "أ", "right-index", "home"),
    key("KeyJ", "J", "ت", "ـ", "right-index", "home"),
    key("KeyK", "K", "ن", "،", "right-middle", "home"),
    key("KeyL", "L", "م", "/", "right-ring", "home"),
    key("Semicolon", ";", "ك", ":", "right-pinky", "home"),
    key("Quote", "'", "ط", '"', "right-pinky", "home"),
  ],
  [
    key("KeyZ", "Z", "ئ", "~", "left-pinky", "bottom"),
    key("KeyX", "X", "ء", "ْ", "left-ring", "bottom"),
    key("KeyC", "C", "ؤ", "}", "left-middle", "bottom"),
    key("KeyV", "V", "ر", "{", "left-index", "bottom"),
    key("KeyB", "B", "لا", "لآ", "left-index", "bottom"),
    key("KeyN", "N", "ى", "آ", "right-index", "bottom"),
    key("KeyM", "M", "ة", "’", "right-index", "bottom"),
    key("Comma", ",", "و", ",", "right-middle", "bottom"),
    key("Period", ".", "ز", ".", "right-ring", "bottom"),
    key("Slash", "/", "ظ", "؟", "right-pinky", "bottom"),
  ],
  [key("Space", "", " ", " ", "thumb", "space", 6)],
];

export const ARABIC_101_KEYS: readonly KeyDef[] = ARABIC_101_ROWS.flat();

export const HOME_ROW_CODES = [
  "KeyA",
  "KeyS",
  "KeyD",
  "KeyF",
  "KeyJ",
  "KeyK",
  "KeyL",
  "Semicolon",
] as const;

export interface KeyStroke {
  key: KeyDef;
  shift: boolean;
}

const strokeByChar = new Map<string, KeyStroke>();
for (const keyDef of ARABIC_101_KEYS) {
  if (!strokeByChar.has(keyDef.base)) {
    strokeByChar.set(keyDef.base, { key: keyDef, shift: false });
  }
}
for (const keyDef of ARABIC_101_KEYS) {
  if (!strokeByChar.has(keyDef.shift)) {
    strokeByChar.set(keyDef.shift, { key: keyDef, shift: true });
  }
}

const keyByCode = new Map(
  ARABIC_101_KEYS.map((keyDef) => [keyDef.code, keyDef]),
);

export function strokeForChar(char: string): KeyStroke | undefined {
  return strokeByChar.get(char);
}

export function keyForCode(code: string): KeyDef | undefined {
  return keyByCode.get(code);
}

export function charsForKeyEvent(
  code: string,
  shift: boolean,
): string | undefined {
  const keyDef = keyByCode.get(code);
  if (keyDef === undefined) {
    return undefined;
  }
  return shift ? keyDef.shift : keyDef.base;
}
