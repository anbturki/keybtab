import type { Language } from "@/lib/i18n/languages";
import type { Theme } from "@/lib/settings/choices";
import { PREFERENCES_KEY } from "@/lib/settings/look";
import { pageSettings } from "@/lib/settings/page-settings";
import { DEFAULT_SETTINGS } from "@/lib/settings/schema";
import { createJsonStore } from "@/lib/storage/json-store";

export interface Preferences {
  showKeyboard: boolean;
  showHands: boolean;
  keySound: boolean;
  feedbackSound: boolean;
  language?: Language;
  theme?: Theme;
}

const store = createJsonStore<Preferences>(
  PREFERENCES_KEY,
  DEFAULT_SETTINGS.learner,
  () => pageSettings().learner,
);

export const usePreferences = store.useValue;

export function updatePreferences(patch: Partial<Preferences>): void {
  store.write({ ...store.read(), ...patch });
}

export function isSoundOn(preferences: Preferences): boolean {
  return preferences.keySound || preferences.feedbackSound;
}
