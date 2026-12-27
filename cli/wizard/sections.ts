import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile } from "node:fs/promises";
import { basename, extname, join, resolve } from "node:path";
import { log, spinner, text } from "@clack/prompts";
import { LANGUAGE_NAMES, LANGUAGES } from "@/lib/i18n/languages";
import { CURRICULUM } from "@/lib/lessons/curriculum";
import {
  COUNTERS,
  type Counter,
  PACES,
  type Pace,
  POSTHOG_CLOUD,
  POSTHOG_REGIONS,
  type PosthogRegion,
  THEMES,
  type Theme,
} from "@/lib/settings/choices";
import { COLOR_PRESETS } from "@/lib/settings/colors";
import type { Settings } from "@/lib/settings/schema";
import { UserError } from "../errors";
import { entryAt, refuseUnlessPlainFile } from "../files";
import { OWN_FILES_DIR } from "../paths";
import { answered } from "../prompts";
import { askChoice, askNumber, askSeveral, askText, askYesNo } from "./ask";
import { checkPosthogKey } from "./posthog";
import { GOAL_PRESETS, OWN_CHOICE, presetNamed } from "./presets";

/** Asks one group of questions and returns the settings with the answers. */
export type Section = (settings: Settings, folder: string) => Promise<Settings>;

export const askNames: Section = async (settings) => {
  const next = structuredClone(settings);
  const ask = (name: string, message: string, current: string) =>
    askText(next, name, message, current);
  next.name.ar = await ask("name.ar", "Site name in Arabic", next.name.ar);
  next.name.en = await ask("name.en", "Site name in English", next.name.en);
  next.tagline.ar = await ask(
    "tagline.ar",
    "Short line after the name, in Arabic (browser tab and link previews)",
    next.tagline.ar,
  );
  next.tagline.en = await ask(
    "tagline.en",
    "The same line in English",
    next.tagline.en,
  );
  next.description.ar = await ask(
    "description.ar",
    "Description for search results, in Arabic",
    next.description.ar,
  );
  next.description.en = await ask(
    "description.en",
    "Description for search results, in English",
    next.description.en,
  );
  return next;
};

async function askColors(settings: Settings): Promise<Settings["colors"]> {
  const presets = Object.entries(COLOR_PRESETS).map(
    ([value, { label, colors }]) => ({
      value,
      label,
      hint: `${colors.brand} and ${colors.brandDeep}`,
    }),
  );
  const chosen = await askChoice(
    "Colour",
    [...presets, { value: OWN_CHOICE, label: "My own colours" }],
    presetNamed(COLOR_PRESETS, settings.colors, (preset) => preset.colors),
  );
  const preset = COLOR_PRESETS[chosen];
  if (preset !== undefined) {
    return preset.colors;
  }
  return {
    brand: await askText(
      settings,
      "colors.brand",
      "Main colour, for keycaps and highlights",
      settings.colors.brand,
    ),
    brandDeep: await askText(
      settings,
      "colors.brandDeep",
      "Darker colour, for buttons with white text",
      settings.colors.brandDeep,
    ),
  };
}

const THEME_LABELS: Readonly<Record<Theme, string>> = {
  light: "Light",
  dark: "Dark",
  system: "Match the visitor's device",
};

export const askLook: Section = async (settings) => {
  const next = structuredClone(settings);
  next.colors = await askColors(next);
  next.language.default = await askChoice(
    "Language of the menus and explanations (the typing is always Arabic)",
    LANGUAGES.map((value) => ({ value, label: LANGUAGE_NAMES[value] })),
    next.language.default,
  );
  next.language.switcher = await askYesNo(
    "Let visitors switch between Arabic and English?",
    next.language.switcher,
  );
  next.theme.default = await askChoice(
    "Appearance",
    THEMES.map((value) => ({ value, label: THEME_LABELS[value] })),
    next.theme.default,
  );
  next.theme.switcher = await askYesNo(
    "Let visitors change the appearance?",
    next.theme.switcher,
  );
  return next;
};

const PACE_LABELS: Readonly<Record<Pace, string>> = {
  slow: "Slow",
  normal: "Normal",
  fast: "Fast",
};

export const askLessons: Section = async (settings) => {
  const next = structuredClone(settings);
  const { course, game } = next;
  course.stages = await askSeveral(
    "Stages to offer (space to switch one, enter to go on)",
    CURRICULUM.map((stage) => ({
      value: stage.id,
      label: stage.title.en,
      hint: `${stage.lessons.length} lessons`,
    })),
    course.stages,
    true,
  );
  const offered = CURRICULUM.filter((stage) =>
    course.stages.includes(stage.id),
  );
  const games = offered
    .flatMap((stage) => stage.lessons)
    .filter((lesson) => lesson.kind === "play");
  if (games.length > 0) {
    const untouched = course.games.filter(
      (id) => !games.some((lesson) => lesson.id === id),
    );
    const picked = await askSeveral(
      "Balloon games to offer (none is fine)",
      games.map(({ id, title }) => ({ value: id, label: title.en })),
      course.games,
    );
    course.games = [...picked, ...untouched];
    if (picked.length > 0) {
      game.balloons = await askNumber(
        next,
        "game.balloons",
        "Balloons in one game",
        game.balloons,
      );
      game.pace = await askChoice(
        "How fast the balloons rise",
        PACES.map((value) => ({ value, label: PACE_LABELS[value] })),
        game.pace,
      );
    }
  }
  const hide = await askYesNo(
    "Hide single lessons?",
    course.hiddenLessons.length > 0,
  );
  course.hiddenLessons = hide
    ? await askSeveral(
        "Lessons to hide",
        offered.flatMap((stage) =>
          stage.lessons.map(({ id, title }) => ({
            value: id,
            label: title.en,
            hint: stage.title.en,
          })),
        ),
        course.hiddenLessons,
      )
    : [];
  return next;
};

const GOAL_QUESTIONS: Readonly<Record<keyof Settings["goals"], string>> = {
  accuracy: "Accuracy needed to pass a lesson, in percent",
  topAccuracy: "Accuracy needed for three stars, in percent",
  startSpeed: "Speed goal of the first lesson, in words a minute",
  lessonsPerExtraWord: "Raise that goal by one word every how many lessons",
  topSpeed: "Highest speed goal of a lesson",
  testAccuracy: "Accuracy needed to pass a speed test, in percent",
  testStartSpeed: "Speed goal of the first speed test",
  testSpeedStep: "Raise it by how many words in each next test",
  testSeconds: "Length of a speed test, in seconds",
};

export const askGoals: Section = async (settings) => {
  const next = structuredClone(settings);
  const chosen = await askChoice(
    "Speed goals",
    [
      ...Object.entries(GOAL_PRESETS).map(([value, { label, hint }]) => ({
        value,
        label,
        hint,
      })),
      { value: OWN_CHOICE, label: "My own numbers" },
    ],
    presetNamed(GOAL_PRESETS, next.goals, (preset) => preset.goals),
  );
  const preset = GOAL_PRESETS[chosen];
  if (preset !== undefined) {
    next.goals = structuredClone(preset.goals);
    return next;
  }
  for (const [name, question] of Object.entries(GOAL_QUESTIONS)) {
    const key = name as keyof Settings["goals"];
    next.goals[key] = await askNumber(
      next,
      `goals.${name}`,
      question,
      next.goals[key],
    );
  }
  return next;
};

const LEARNER_LABELS: Readonly<Record<keyof Settings["learner"], string>> = {
  showKeyboard: "Show the keyboard",
  showHands: "Show the hands",
  keySound: "Typing sound",
  feedbackSound: "Right and wrong sounds",
};

export const askLearner: Section = async (settings) => {
  const names = Object.keys(LEARNER_LABELS) as (keyof Settings["learner"])[];
  const on = await askSeveral(
    "What is on when someone first opens the site (they can change it later)",
    names.map((value) => ({ value, label: LEARNER_LABELS[value] })),
    names.filter((name) => settings.learner[name]),
  );
  const learner = Object.fromEntries(
    names.map((name) => [name, on.includes(name)]),
  ) as Settings["learner"];
  return { ...settings, learner };
};

async function askFile(
  message: string,
  endings: readonly string[],
  current: string | undefined,
): Promise<string | undefined> {
  const answer = await text({
    message,
    placeholder: current === undefined ? undefined : `keep ${current}`,
    validate: (value) => {
      if (value === undefined || value === "") {
        return current === undefined ? "Type the path of a file" : undefined;
      }
      if (!endings.includes(extname(value).toLowerCase())) {
        return `This must end in ${endings.join(" or ")}`;
      }
      return existsSync(resolve(value)) ? undefined : "There is no such file";
    },
  });
  return answered(answer) || undefined;
}

async function keepFile(folder: string, source: string): Promise<string> {
  const ownFiles = join(folder, OWN_FILES_DIR);
  const target = join(ownFiles, "video");
  const name = basename(source).replace(/[^A-Za-z0-9._-]+/g, "-");
  const destination = join(target, name);
  if (resolve(source) === destination) {
    return `/video/${name}`;
  }
  for (const place of [ownFiles, target]) {
    if ((await entryAt(place))?.isSymbolicLink()) {
      throw new UserError(
        `${place} is a link, so keybtab will not write to it. Copy ${name} there yourself, then run this again.`,
      );
    }
  }
  await refuseUnlessPlainFile(destination);
  if ((await entryAt(destination)) !== undefined) {
    const [ours, theirs] = await Promise.all(
      [destination, source].map((file) => readFile(file)),
    );
    if (!ours?.equals(theirs ?? Buffer.alloc(0))) {
      throw new UserError(
        `${destination} already exists and is a different file. Rename one of them, then run this again.`,
      );
    }
    return `/video/${name}`;
  }
  await mkdir(target, { recursive: true });
  await copyFile(source, destination);
  return `/video/${name}`;
}

export const askVideo: Section = async (settings, folder) => {
  const current = settings.introVideo;
  const wanted = await askYesNo(
    "Use your own video for the first lesson? Without one it shows how to sit and which finger presses each key.",
    current !== null,
  );
  if (!wanted) {
    return { ...settings, introVideo: null };
  }
  const video = await askFile("Video file", [".mp4", ".webm"], current?.video);
  const captions = await askFile(
    "Captions file, for people who cannot hear it",
    [".vtt"],
    current?.captions,
  );
  const introVideo = {
    chapters: [],
    ...current,
    video: video ? await keepFile(folder, video) : (current?.video ?? ""),
    captions: captions
      ? await keepFile(folder, captions)
      : (current?.captions ?? ""),
  };
  return { ...settings, introVideo };
};

const COUNTER_LABELS: Readonly<Record<Counter, string>> = {
  none: "Do not count visits",
  posthog: "PostHog, with your own project",
};

const REGION_LABELS: Readonly<Record<PosthogRegion, string>> = {
  us: "PostHog Cloud, United States",
  eu: "PostHog Cloud, Europe",
  own: "My own PostHog address",
};

export const askVisits: Section = async (settings) => {
  const next = structuredClone(settings);
  const { visits } = next;
  const counter = await askChoice(
    "Count visits?",
    COUNTERS.map((value) => ({ value, label: COUNTER_LABELS[value] })),
    visits.counter,
  );
  if (counter === "none") {
    visits.counter = counter;
    return next;
  }
  visits.posthogRegion = await askChoice(
    "Where is your PostHog project?",
    POSTHOG_REGIONS.map((value) => ({ value, label: REGION_LABELS[value] })),
    visits.posthogRegion,
  );
  if (visits.posthogRegion === "own") {
    visits.posthogAddress = await askText(
      next,
      "visits.posthogAddress",
      "Address of your PostHog",
      visits.posthogAddress ?? "",
      "https://posthog.example.com",
    );
  }
  const address =
    visits.posthogRegion === "own"
      ? visits.posthogAddress
      : POSTHOG_CLOUD[visits.posthogRegion].api;
  log.info(
    "The project key says which PostHog project gets the visits. Find it in PostHog under Settings, Project. It is public: every visitor's browser receives it.",
  );
  while (true) {
    const key = await askText(
      next,
      "visits.posthogKey",
      "Project key",
      visits.posthogKey ?? "",
      "phc_...",
    );
    const progress = spinner();
    progress.start("Checking the key with PostHog");
    try {
      await checkPosthogKey(address ?? "", key);
      progress.stop("PostHog accepted the key");
      visits.counter = counter;
      visits.posthogKey = key;
      return next;
    } catch (error) {
      if (!(error instanceof UserError)) {
        throw error;
      }
      progress.error(error.message);
    }
    if (!(await askYesNo("Try another key? No leaves counting off.", true))) {
      visits.counter = "none";
      return next;
    }
  }
};
