const CHANNEL_STARTS = [1, 3, 5] as const;
const WHITE_LUMINANCE = 1;

export const MIN_CONTRAST = 4.5;

function linear(channel: number): number {
  return channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4;
}

/** WCAG 2.2 contrast ratio of a "#rrggbb" colour against white. */
export function contrastWithWhite(hex: string): number {
  const [red, green, blue] = CHANNEL_STARTS.map((start) =>
    linear(Number.parseInt(hex.slice(start, start + 2), 16) / 255),
  );
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return (WHITE_LUMINANCE + 0.05) / (luminance + 0.05);
}

export interface BrandColors {
  brand: string;
  brandDeep: string;
}

export const COLOR_PRESETS: Readonly<
  Record<string, { label: string; colors: BrandColors }>
> = {
  blue: {
    label: "Blue",
    colors: { brand: "#3b82f6", brandDeep: "#1d4ed8" },
  },
  teal: {
    label: "Teal",
    colors: { brand: "#14a89a", brandDeep: "#0f766e" },
  },
  green: {
    label: "Green",
    colors: { brand: "#35a853", brandDeep: "#1f7a37" },
  },
  plum: {
    label: "Plum",
    colors: { brand: "#a35bd6", brandDeep: "#7e33b5" },
  },
  red: { label: "Red", colors: { brand: "#e5534b", brandDeep: "#b42318" } },
};
