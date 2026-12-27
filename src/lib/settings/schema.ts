import * as z from "zod/mini";
import { LANGUAGES } from "@/lib/i18n/languages";
import { GAME_IDS, LESSON_IDS, STAGE_IDS } from "@/lib/lessons/curriculum";
import { COUNTERS, HOSTS, PACES, POSTHOG_REGIONS, THEMES } from "./choices";
import { contrastWithWhite, MIN_CONTRAST } from "./colors";

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const PLAIN_TEXT = /^\P{Cc}+$/u;
const WORKER_NAME = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;
const LABEL = "[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?";
const HOST_NAME = new RegExp(
  `^(?=.{1,253}$)(?:${LABEL}\\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{0,58}[a-z0-9])$`,
);
/** Also "localhost", a name on a local network, and IP addresses. */
const ORIGIN_HOST = new RegExp(
  `^(?=.{1,253}$)(?:${LABEL}(?:\\.${LABEL})*|\\[[0-9a-f:.]+\\])$`,
);
const POSTHOG_KEY = /^phc_[A-Za-z0-9]+$/;
const FILE_PATH = /^\/[A-Za-z0-9._/-]+$/;

export function isOrigin(value: string): boolean {
  if (!URL.canParse(value)) {
    return false;
  }
  const url = new URL(value);
  return (
    /^https?:$/.test(url.protocol) &&
    ORIGIN_HOST.test(url.hostname) &&
    url.origin === value
  );
}

function text(longest: number) {
  return z
    .string()
    .check(
      z.minLength(1, "must not be empty"),
      z.maxLength(longest, `must be ${longest} characters or fewer`),
      z.regex(PLAIN_TEXT, "must be plain text on one line"),
    );
}

function localized(longest: number, ar: string, en: string) {
  return z.prefault(
    z.strictObject({
      ar: z._default(text(longest), ar),
      en: z._default(text(longest), en),
    }),
    {},
  );
}

function wholeNumber(smallest: number, largest: number, fallback: number) {
  const range = `must be a whole number from ${smallest} to ${largest}`;
  return z._default(
    z
      .number(range)
      .check(
        z.multipleOf(1, range),
        z.minimum(smallest, range),
        z.maximum(largest, range),
      ),
    fallback,
  );
}

const color = z
  .string()
  .check(z.regex(HEX_COLOR, 'must be a colour like "#1d4ed8"'));

const origin = z
  .string()
  .check(
    z.refine(
      isOrigin,
      'must be an address like "https://typing.example.com", without a path or a slash at the end',
    ),
  );

const filePath = z
  .string()
  .check(z.regex(FILE_PATH, 'must be a path like "/video/intro.mp4"'));

const introVideoSchema = z.strictObject({
  video: filePath,
  poster: z.nullish(filePath),
  captions: filePath,
  chapters: z._default(
    z.array(
      z.strictObject({
        title: text(60),
        seconds: z.number().check(z.minimum(0, "must not be negative")),
      }),
    ),
    [],
  ),
});

export type IntroVideo = z.infer<typeof introVideoSchema>;

export const settingsSchema = z.strictObject({
  name: localized(60, "الكيبتاب", "Keybtab"),
  tagline: localized(
    120,
    "تعلّم الكتابة السريعة بالعربية",
    "Learn to touch type in Arabic",
  ),
  description: localized(
    300,
    "دروس تفاعلية مجانية لتعلّم الكتابة باللمس على لوحة المفاتيح العربية، من الصف الأوسط حتى الجمل الكاملة، مع يدين توضحان الإصبع الصحيح لكل حرف.",
    "Free interactive lessons for touch typing on the Arabic keyboard, from the home row to full sentences, with two hands that show the right finger for every letter.",
  ),
  keywords: z._default(z.array(text(60)), [
    "تعلم الكتابة على الكيبورد",
    "الكتابة باللمس",
    "تعلم الطباعة السريعة",
    "لوحة المفاتيح العربية",
    "دروس الطباعة",
    "سرعة الكتابة",
    "Arabic typing",
    "Arabic touch typing",
  ]),
  address: z._default(z.nullable(origin), null),
  colors: z.prefault(
    z.strictObject({
      brand: z._default(color, "#3b82f6"),
      brandDeep: z._default(
        color.check(
          z.refine(
            (value) =>
              !HEX_COLOR.test(value) ||
              contrastWithWhite(value) >= MIN_CONTRAST,
            "is too light: white text on it would be hard to read",
          ),
        ),
        "#1d4ed8",
      ),
    }),
    {},
  ),
  language: z.prefault(
    z.strictObject({
      default: z._default(z.enum(LANGUAGES), "ar"),
      switcher: z._default(z.boolean(), false),
    }),
    {},
  ),
  theme: z.prefault(
    z.strictObject({
      default: z._default(z.enum(THEMES), "light"),
      switcher: z._default(z.boolean(), false),
    }),
    {},
  ),
  course: z.prefault(
    z
      .strictObject({
        stages: z._default(z.array(z.enum(STAGE_IDS)), STAGE_IDS),
        games: z._default(z.array(z.enum(GAME_IDS)), GAME_IDS),
        hiddenLessons: z._default(z.array(z.enum(LESSON_IDS)), []),
      })
      .check(
        z.refine(
          (course) => course.stages.length > 0,
          "must keep at least one stage",
        ),
      ),
    {},
  ),
  goals: z.prefault(
    z.strictObject({
      accuracy: wholeNumber(50, 100, 90),
      topAccuracy: wholeNumber(50, 100, 97),
      startSpeed: wholeNumber(1, 100, 8),
      lessonsPerExtraWord: wholeNumber(1, 50, 4),
      topSpeed: wholeNumber(1, 150, 35),
      testAccuracy: wholeNumber(50, 100, 92),
      testStartSpeed: wholeNumber(1, 150, 12),
      testSpeedStep: wholeNumber(0, 50, 4),
      testSeconds: wholeNumber(15, 600, 60),
    }),
    {},
  ),
  game: z.prefault(
    z.strictObject({
      balloons: wholeNumber(5, 100, 24),
      pace: z._default(z.enum(PACES), "normal"),
    }),
    {},
  ),
  learner: z.prefault(
    z.strictObject({
      showKeyboard: z._default(z.boolean(), true),
      showHands: z._default(z.boolean(), true),
      keySound: z._default(z.boolean(), true),
      feedbackSound: z._default(z.boolean(), true),
    }),
    {},
  ),
  introVideo: z._default(z.nullable(introVideoSchema), null),
  visits: z.prefault(
    z
      .strictObject({
        counter: z._default(z.enum(COUNTERS), "none"),
        posthogKey: z._default(
          z.nullable(
            z
              .string()
              .check(
                z.regex(POSTHOG_KEY, 'must be a project key like "phc_..."'),
              ),
          ),
          null,
        ),
        posthogRegion: z._default(z.enum(POSTHOG_REGIONS), "us"),
        posthogAddress: z._default(z.nullable(origin), null),
      })
      .check(
        z.refine(
          (visits) =>
            visits.counter !== "posthog" || visits.posthogKey !== null,
          "needs posthogKey when counter is posthog",
        ),
        z.refine(
          (visits) =>
            visits.counter !== "posthog" ||
            visits.posthogRegion !== "own" ||
            visits.posthogAddress !== null,
          "needs posthogAddress when posthogRegion is own",
        ),
      ),
    {},
  ),
  hosting: z.prefault(
    z.strictObject({
      host: z._default(z.enum(HOSTS), "folder"),
      worker: z._default(
        z
          .string()
          .check(
            z.regex(
              WORKER_NAME,
              "must use lowercase letters, digits and hyphens, 63 at most",
            ),
          ),
        "keybtab",
      ),
      domain: z._default(
        z.nullable(
          z
            .string()
            .check(
              z.regex(HOST_NAME, 'must be a domain like "typing.example.com"'),
            ),
        ),
        null,
      ),
      dockerPort: wholeNumber(1024, 65535, 3570),
    }),
    {},
  ),
});

export type Settings = z.infer<typeof settingsSchema>;
export type SettingsInput = z.input<typeof settingsSchema>;

/** The settings the pages read. Hosting stays out of the published site. */
export type PageSettings = Omit<SettingsInput, "hosting">;

export const DEFAULT_SETTINGS: Settings = settingsSchema.parse({});
