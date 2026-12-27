import type { Language } from "@/lib/i18n/languages";
import { courseFor } from "@/lib/lessons/course";
import type { Settings } from "@/lib/settings/schema";
import { pageHead, siteTitle } from "@/lib/site/page-head";
import { escapeMarkup } from "./markup";
import { SHARE_SIZE, TOUCH_ICON_SIZE } from "./pictures";

const LOCALES: Readonly<Record<Language, string>> = {
  ar: "ar_SA",
  en: "en_US",
};
const COURSE_HOURS = "PT10H";

export interface PictureVersions {
  icon: string;
  touchIcon: string;
  share: string;
}

/** JSON that is safe inside a script element. */
export function scriptJson(value: unknown, indent?: number): string {
  return JSON.stringify(value, null, indent)
    .replaceAll("<", "\\u003c")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

function meta(kind: "name" | "property", key: string, content: string): string {
  return `<meta ${kind}="${key}" content="${escapeMarkup(content)}"/>`;
}

function pictureTags(address: string, version: string, alt: string): string[] {
  const url = `${address}/opengraph-image?${version}`;
  return [
    meta("property", "og:image", url),
    meta("property", "og:image:type", "image/png"),
    meta("property", "og:image:width", String(SHARE_SIZE.width)),
    meta("property", "og:image:height", String(SHARE_SIZE.height)),
    meta("property", "og:image:alt", alt),
    meta("name", "twitter:image", url),
    meta("name", "twitter:image:alt", alt),
    meta("name", "twitter:image:type", "image/png"),
    meta("name", "twitter:image:width", String(SHARE_SIZE.width)),
    meta("name", "twitter:image:height", String(SHARE_SIZE.height)),
  ];
}

export function structuredData(settings: Settings, path: string): string {
  const { address } = settings;
  if (address === null || path !== "/") {
    return "";
  }
  const language = settings.language.default;
  const name = settings.name[language];
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name, url: address, inLanguage: language },
      {
        "@type": "Course",
        name: siteTitle(settings, language),
        description: settings.description[language],
        url: address,
        inLanguage: language,
        isAccessibleForFree: true,
        numberOfLessons: courseFor(settings).lessons.length,
        provider: { "@type": "Organization", name, url: address },
        image: `${address}/opengraph-image`,
        offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
        hasCourseInstance: {
          "@type": "CourseInstance",
          courseMode: "online",
          courseWorkload: COURSE_HOURS,
        },
      },
    ],
  };
  return `<script type="application/ld+json">${scriptJson(data)}</script>`;
}

export function headTags(
  settings: Settings,
  path: string,
  versions: PictureVersions,
): string {
  const language = settings.language.default;
  const { address, name } = settings;
  const page = pageHead(settings, language, path);
  const home = pageHead(settings, language, "/");
  const isHome = path === "/";
  const tags = [
    meta("name", "theme-color", settings.colors.brandDeep),
    `<title>${escapeMarkup(page.title)}</title>`,
    meta("name", "description", page.description),
    meta("name", "application-name", name[language]),
    '<link rel="manifest" href="/manifest.webmanifest"/>',
    meta("name", "keywords", settings.keywords.join(",")),
    meta("property", "og:title", home.title),
    meta("property", "og:description", home.description),
    meta("property", "og:site_name", name[language]),
    meta("property", "og:locale", LOCALES[language]),
    meta("property", "og:type", "website"),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", home.title),
    meta("name", "twitter:description", home.description),
    `<link rel="icon" href="/icon.svg?${versions.icon}" sizes="any" type="image/svg+xml"/>`,
    `<link rel="apple-touch-icon" href="/apple-icon?${versions.touchIcon}" type="image/png" sizes="${TOUCH_ICON_SIZE}x${TOUCH_ICON_SIZE}"/>`,
  ];
  if (address !== null) {
    const canonical = `${address}${isHome ? "" : path}`;
    tags.push(
      `<link rel="canonical" href="${escapeMarkup(canonical)}"/>`,
      meta("property", "og:url", address),
      ...pictureTags(address, versions.share, home.title),
    );
  }
  return tags.join("");
}
