const COMBINING_MARK = /[ً-ْ]/;
const TATWEEL = "ـ";

export function displayChar(char: string, spaceLabel: string): string {
  if (char === " ") {
    return spaceLabel;
  }
  return COMBINING_MARK.test(char) ? `${TATWEEL}${char}` : char;
}

export function joinDisplay(
  chars: readonly string[],
  separator: string,
): string {
  return chars.map((char) => displayChar(char, char)).join(separator);
}
