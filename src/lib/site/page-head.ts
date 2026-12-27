import type { Language } from "@/lib/i18n/languages";
import { courseFor } from "@/lib/lessons/course";
import type { Settings } from "@/lib/settings/schema";

const LESSON_PATH = /^\/lesson\/([a-z0-9-]+)$/;

export const TEACHES: Readonly<Record<Language, string>> = {
  ar: "تعلّم الكتابة باللمس على لوحة المفاتيح العربية",
  en: "Learn to touch type on the Arabic keyboard",
};

export interface PageHead {
  title: string;
  description: string;
}

export function siteTitle(settings: Settings, language: Language): string {
  return `${settings.name[language]}: ${settings.tagline[language]}`;
}

function lessonDescription(
  title: string,
  stage: string,
  language: Language,
): string {
  if (language === "ar") {
    return `درس «${title}» ضمن مرحلة ${stage}. ${TEACHES.ar}.`;
  }
  return `Lesson "${title}" in the ${stage} stage. ${TEACHES.en}.`;
}

export function pageHead(
  settings: Settings,
  language: Language,
  path: string,
): PageHead {
  const lessonId = LESSON_PATH.exec(path)?.[1];
  const stage = courseFor(settings).stages.find((entry) =>
    entry.lessons.some((lesson) => lesson.id === lessonId),
  );
  const lesson = stage?.lessons.find((entry) => entry.id === lessonId);
  if (stage === undefined || lesson === undefined) {
    return {
      title: siteTitle(settings, language),
      description: settings.description[language],
    };
  }
  return {
    title: `${lesson.title[language]} | ${settings.name[language]}`,
    description: lessonDescription(
      lesson.title[language],
      stage.title[language],
      language,
    ),
  };
}
