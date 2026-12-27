import { DEFAULT_SETTINGS, type Settings, settingsSchema } from "./schema";

let current: Settings | undefined;

function readFromPage(): Settings {
  const written = window.keybtabSettings ?? {};
  if (Object.keys(written).length === 0) {
    return DEFAULT_SETTINGS;
  }
  const parsed = settingsSchema.safeParse(written);
  return parsed.success ? parsed.data : DEFAULT_SETTINGS;
}

/** Reads what settings.js put on the page. Bad settings fall back to defaults. */
export function pageSettings(): Settings {
  if (current === undefined) {
    current = readFromPage();
  }
  return current;
}
