import type { SettingsInput } from "./schema";

export const PREFERENCES_KEY = "ar-writer.preferences.v2";
export const WAIT_CLASS = "keybtab-wait";

declare global {
  interface Window {
    keybtabSettings?: unknown;
  }
}

interface SavedLook {
  language?: string;
  theme?: string;
}

/**
 * Runs from an inline script before the first paint, so it is sent to the
 * browser as text and must not use anything from outside its own body.
 */
export function applyLook(preferencesKey: string, waitClass?: string): void {
  const root = document.documentElement;
  const settings = (window.keybtabSettings ?? {}) as SettingsInput;
  let saved: SavedLook = {};
  try {
    saved = JSON.parse(localStorage.getItem(preferencesKey) ?? "{}") ?? {};
  } catch {}
  const savedLanguage = settings.language?.switcher
    ? saved.language
    : undefined;
  const savedTheme = settings.theme?.switcher ? saved.theme : undefined;
  const language = savedLanguage ?? settings.language?.default ?? "ar";
  const theme = savedTheme ?? settings.theme?.default ?? "light";
  const prefersDark = matchMedia("(prefers-color-scheme: dark)").matches;
  root.lang = language;
  root.dir = language === "ar" ? "rtl" : "ltr";
  root.classList.toggle(
    "dark",
    theme === "dark" || (theme === "system" && prefersDark),
  );
  root.classList.toggle("own-colors", settings.colors?.brand !== undefined);
  if (settings.colors?.brand) {
    root.style.setProperty("--brand", settings.colors.brand);
  }
  if (settings.colors?.brandDeep) {
    root.style.setProperty("--brand-deep", settings.colors.brandDeep);
  }
  if (waitClass && Object.keys(settings).length > 0) {
    root.classList.add(waitClass);
  }
}

export const LOOK_SCRIPT = `(${applyLook.toString()})(${JSON.stringify(PREFERENCES_KEY)},${JSON.stringify(WAIT_CLASS)})`;
