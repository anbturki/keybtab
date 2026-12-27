import { useSyncExternalStore } from "react";
import { DIRECTIONS, type Language } from "@/lib/i18n/languages";
import { MESSAGES, type Messages } from "@/lib/i18n/messages";
import { type Course, courseFor } from "@/lib/lessons/course";
import { usePreferences } from "@/lib/preferences/store";
import { pageSettings } from "./page-settings";
import { DEFAULT_SETTINGS, type Settings } from "./schema";

function subscribe(): () => void {
  return () => undefined;
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, pageSettings, () => DEFAULT_SETTINGS);
}

export function useCourse(): Course {
  return courseFor(useSettings());
}

export function useLanguage(): Language {
  const { language } = useSettings();
  const chosen = usePreferences().language;
  return language.switcher && chosen !== undefined ? chosen : language.default;
}

export function useDirection(): "rtl" | "ltr" {
  return DIRECTIONS[useLanguage()];
}

export function useMessages(): Messages {
  return MESSAGES[useLanguage()];
}
