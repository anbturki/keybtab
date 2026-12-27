"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { usePreferences } from "@/lib/preferences/store";
import { applyLook, PREFERENCES_KEY, WAIT_CLASS } from "@/lib/settings/look";
import { useLanguage, useSettings } from "@/lib/settings/store";
import { pageHead } from "@/lib/site/page-head";

const SYSTEM_DARK = "(prefers-color-scheme: dark)";

/** Keeps the document's language, colours and title in step with the settings. */
export function PageLook() {
  const pathname = usePathname();
  const settings = useSettings();
  const language = useLanguage();
  const { theme } = usePreferences();

  // biome-ignore lint/correctness/useExhaustiveDependencies: the saved language and theme are read inside applyLook
  useEffect(() => {
    const apply = () => applyLook(PREFERENCES_KEY);
    apply();
    document.documentElement.classList.remove(WAIT_CLASS);
    const system = matchMedia(SYSTEM_DARK);
    system.addEventListener("change", apply);
    return () => system.removeEventListener("change", apply);
  }, [language, theme]);

  useEffect(() => {
    document.title = pageHead(settings, language, pathname).title;
  }, [settings, language, pathname]);

  return null;
}
