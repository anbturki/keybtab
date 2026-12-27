import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import {
  copyFile,
  cp,
  mkdir,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { basename, join } from "node:path";
import { log } from "@clack/prompts";
import { DIRECTIONS } from "@/lib/i18n/languages";
import { courseFor } from "@/lib/lessons/course";
import { LESSON_IDS } from "@/lib/lessons/curriculum";
import type { Settings } from "@/lib/settings/schema";
import { siteTitle, TEACHES } from "@/lib/site/page-head";
import { UserError } from "../errors";
import { entryAt, isWrittenByBuild, WRITTEN_BY } from "../files";
import { changedSettings } from "../folder";
import { APP_DIR, BUILD_MARK, LICENCE_FILES, OWN_FILES_DIR } from "../paths";
import {
  headTags,
  type PictureVersions,
  scriptJson,
  structuredData,
} from "./head";
import { escapeMarkup } from "./markup";
import { copyOwnFiles, listOwnFiles, type OwnFiles } from "./own-files";
import {
  iconSvg,
  PAPER,
  sharePng,
  TOUCH_ICON_SIZE,
  touchIconPng,
} from "./pictures";

const TEMPLATE_ROOT = '<html lang="ar" dir="rtl"';
const HEAD_MARK = '<script src="/settings.js">';
const HEAD_END = "</head>";
const NEVER_CACHE = "no-cache";

function versionOf(content: string | Uint8Array): string {
  return createHash("sha256").update(content).digest("hex").slice(0, 16);
}

function pagePath(file: string): string {
  const name = file.replace(/\.html$/, "");
  return name.startsWith("lesson/") ? `/${name}` : "/";
}

function finishPage(
  html: string,
  settings: Settings,
  path: string,
  versions: PictureVersions,
): string {
  const marks = [TEMPLATE_ROOT, HEAD_MARK, HEAD_END];
  if (marks.some((mark) => !html.includes(mark))) {
    throw new Error(`The page for ${path} does not match this version.`);
  }
  const language = settings.language.default;
  const root = `<html lang="${language}" dir="${DIRECTIONS[language]}"`;
  const head = `${headTags(settings, path, versions)}${HEAD_MARK}`;
  const end = `${structuredData(settings, path)}${HEAD_END}`;
  return html
    .replace(TEMPLATE_ROOT, () => root)
    .replace(HEAD_MARK, () => head)
    .replace(HEAD_END, () => end);
}

function settingsScript(settings: Settings): string {
  const { hosting: _hosting, ...forPages } = changedSettings(settings);
  return [
    `// ${WRITTEN_BY}. The pages read this file each time they load.`,
    `window.keybtabSettings = ${scriptJson(forPages, 2)};`,
    "",
  ].join("\n");
}

function manifest(settings: Settings): string {
  const language = settings.language.default;
  const touchSize = `${TOUCH_ICON_SIZE}x${TOUCH_ICON_SIZE}`;
  return JSON.stringify({
    name: siteTitle(settings, language),
    short_name: settings.name[language],
    description: TEACHES[language],
    lang: language,
    dir: DIRECTIONS[language],
    start_url: "/",
    display: "standalone",
    background_color: PAPER,
    theme_color: settings.colors.brandDeep,
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: touchSize, type: "image/png" },
    ],
  });
}

function robots({ address }: Settings): string {
  const rules = "User-Agent: *\nAllow: /\n";
  return address === null
    ? rules
    : `${rules}\nSitemap: ${address}/sitemap.xml\n`;
}

function sitemapEntry(url: string, frequency: string, priority: number) {
  return `<url>\n<loc>${escapeMarkup(url)}</loc>\n<changefreq>${frequency}</changefreq>\n<priority>${priority}</priority>\n</url>\n`;
}

function sitemap(settings: Settings, address: string): string {
  const lessons = courseFor(settings).lessons.map((lesson) =>
    sitemapEntry(`${address}/lesson/${lesson.id}`, "monthly", 0.6),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>\n',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n',
    sitemapEntry(`${address}/`, "weekly", 1),
    ...lessons,
    "</urlset>\n",
  ].join("");
}

const HEADERS = `/opengraph-image
  Content-Type: image/png
/apple-icon
  Content-Type: image/png
/settings.js
  Cache-Control: ${NEVER_CACHE}
`;

async function removeLessonsNotOffered(site: string, settings: Settings) {
  const offered = new Set(
    courseFor(settings).lessons.map((lesson) => lesson.id),
  );
  const removed = LESSON_IDS.filter((id) => !offered.has(id));
  await Promise.all(
    removed.flatMap((id) =>
      ["", ".html", ".txt"].map((ending) =>
        rm(join(site, "lesson", `${id}${ending}`), {
          recursive: true,
          force: true,
        }),
      ),
    ),
  );
}

async function refuseForeignSite(site: string): Promise<void> {
  const entry = await entryAt(site);
  if (entry === undefined) {
    return;
  }
  if (!entry.isDirectory()) {
    throw new UserError(
      `${site} is a link or a file, so it was left alone. Move it, or choose another folder.`,
    );
  }
  const isEmpty = (await readdir(site)).length === 0;
  if (!isEmpty && !(await isWrittenByBuild(join(site, BUILD_MARK)))) {
    throw new UserError(
      `${site} has files that keybtab did not write, so it was left alone. Move it, or choose another folder.`,
    );
  }
}

function checkIntroVideo(
  ownFiles: readonly string[],
  { introVideo }: Settings,
): void {
  if (introVideo === null) {
    return;
  }
  const named = [introVideo.video, introVideo.poster, introVideo.captions];
  const missing = named.filter(
    (file) => typeof file === "string" && !ownFiles.includes(file.slice(1)),
  );
  if (missing.length > 0) {
    throw new UserError(
      `introVideo names files that are not in your "${OWN_FILES_DIR}" folder: ${missing.join(", ")}`,
    );
  }
}

/** Finds what would stop a build, without changing anything. */
export async function checkSite(
  folder: string,
  site: string,
  settings: Settings,
): Promise<OwnFiles> {
  if (!existsSync(APP_DIR)) {
    throw new UserError("The pages are missing. Run: bun run build");
  }
  await refuseForeignSite(site);
  const own = await listOwnFiles(join(folder, OWN_FILES_DIR));
  checkIntroVideo(own.files, settings);
  return own;
}

/** Copies the ready pages to `site` and writes the settings into them. */
export async function buildSite(
  folder: string,
  site: string,
  settings: Settings,
): Promise<void> {
  const own = await checkSite(folder, site, settings);
  if (own.brokenLinks.length > 0) {
    log.warn(
      `Left out of the site, because these links in "${OWN_FILES_DIR}" lead nowhere: ${own.brokenLinks.join(", ")}`,
    );
  }
  await rm(site, { recursive: true, force: true });
  await mkdir(site, { recursive: true });
  await writeFile(
    join(site, BUILD_MARK),
    `${WRITTEN_BY}. The next build deletes this folder and makes it again.\n`,
  );
  await cp(APP_DIR, site, { recursive: true });
  await Promise.all(
    LICENCE_FILES.map((file) => copyFile(file, join(site, basename(file)))),
  );
  await removeLessonsNotOffered(site, settings);

  const icon = iconSvg(settings);
  const touchIcon = await touchIconPng(settings);
  const share = await sharePng(settings);
  const versions: PictureVersions = {
    icon: versionOf(icon),
    touchIcon: versionOf(touchIcon),
    share: versionOf(share),
  };
  const files: Record<string, string | Uint8Array> = {
    "icon.svg": icon,
    "apple-icon": touchIcon,
    "opengraph-image": share,
    "settings.js": settingsScript(settings),
    "manifest.webmanifest": manifest(settings),
    "robots.txt": robots(settings),
    _headers: HEADERS,
  };
  if (settings.address !== null) {
    files["sitemap.xml"] = sitemap(settings, settings.address);
  }
  await Promise.all(
    Object.entries(files).map(([name, content]) =>
      writeFile(join(site, name), content),
    ),
  );

  const pages = (await readdir(site, { recursive: true })).filter((file) =>
    file.endsWith(".html"),
  );
  await Promise.all(
    pages.map(async (file) => {
      const path = join(site, file);
      const html = await readFile(path, "utf8");
      const page = pagePath(file.replaceAll("\\", "/"));
      await writeFile(path, finishPage(html, settings, page, versions));
    }),
  );

  await copyOwnFiles(join(folder, OWN_FILES_DIR), site, own.files);
}
