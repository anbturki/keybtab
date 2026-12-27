export const LANGUAGES = ["ar", "en"] as const;
export type Language = (typeof LANGUAGES)[number];

export type Localized = Readonly<Record<Language, string>>;

export const DIRECTIONS: Readonly<Record<Language, "rtl" | "ltr">> = {
  ar: "rtl",
  en: "ltr",
};

export const LANGUAGE_NAMES: Localized = { ar: "العربية", en: "English" };
