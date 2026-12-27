import { mkdir } from "node:fs/promises";
import { relative, resolve } from "node:path";
import { intro, log, note, text } from "@clack/prompts";
import { courseFor } from "@/lib/lessons/course";
import type { Settings } from "@/lib/settings/schema";
import {
  hasSettings,
  ignoreGeneratedFiles,
  readSecrets,
  readSettings,
  refuseLinkedFiles,
  type Secrets,
  writeSecrets,
  writeSettings,
} from "../folder";
import { HOST_ADAPTERS } from "../hosts";
import { SETTINGS_FILE } from "../paths";
import { answered } from "../prompts";
import { buildFolder, checkFolder, publish } from "../publish";
import { askSeveral, askYesNo } from "./ask";
import { askHosting } from "./hosting";
import {
  askGoals,
  askLearner,
  askLessons,
  askLook,
  askNames,
  askVideo,
  askVisits,
  type Section,
} from "./sections";

const DEFAULT_FOLDER = "keybtab-site";

const SECTIONS = {
  names: { label: "Name and description", ask: askNames },
  look: { label: "Colours, language and appearance", ask: askLook },
  lessons: { label: "Lessons and games", ask: askLessons },
  goals: { label: "Speed goals", ask: askGoals },
  learner: {
    label: "Keyboard, hands and sounds at the start",
    ask: askLearner,
  },
  video: { label: "Introduction video", ask: askVideo },
  visits: { label: "Visit counting", ask: askVisits },
} as const satisfies Record<string, { label: string; ask: Section }>;

type SectionName = keyof typeof SECTIONS | "hosting";

const SECTION_CHOICES: { value: SectionName; label: string }[] = [
  ...Object.entries(SECTIONS).map(([value, { label }]) => ({
    value: value as SectionName,
    label,
  })),
  { value: "hosting", label: "Where it lives, and its address" },
];

async function chooseFolder(given: string | undefined): Promise<string> {
  if (given !== undefined) {
    return resolve(given);
  }
  if (await hasSettings(process.cwd())) {
    return process.cwd();
  }
  const answer = await text({
    message: "Folder for your copy",
    initialValue: DEFAULT_FOLDER,
    validate: (value) => (value?.trim() ? undefined : "Type a folder name"),
  });
  return resolve(answered(answer));
}

function summary(settings: Settings): string {
  const { stages, lessons } = courseFor(settings);
  return [
    `Name       ${settings.name.en} / ${settings.name.ar}`,
    `Address    ${settings.address ?? "not set"}`,
    `Look       ${settings.colors.brand}, ${settings.language.default}, ${settings.theme.default}`,
    `Lessons    ${lessons.length} in ${stages.length} stages`,
    `Goals      ${settings.goals.startSpeed} to ${settings.goals.topSpeed} words a minute, ${settings.goals.accuracy}%`,
    `Video      ${settings.introVideo === null ? "none" : settings.introVideo.video}`,
    `Visits     ${settings.visits.counter === "none" ? "not counted" : settings.visits.counter}`,
    `Hosting    ${HOST_ADAPTERS[settings.hosting.host].label}`,
  ].join("\n");
}

export async function save(
  folder: string,
  settings: Settings,
  typed: Secrets,
): Promise<void> {
  await refuseLinkedFiles(folder);
  await mkdir(folder, { recursive: true });
  await ignoreGeneratedFiles(folder);
  await writeSettings(folder, settings);
  if (Object.keys(typed).length > 0) {
    await writeSecrets(folder, typed);
  }
}

export interface SetupResult {
  folder: string;
  commandPrefix: string;
}

export async function setup(
  given: string | undefined,
): Promise<SetupResult | undefined> {
  intro("Set up your own copy of Keybtab");
  const folder = await chooseFolder(given);
  await refuseLinkedFiles(folder);
  const isSecondRun = await hasSettings(folder);
  let settings = await readSettings(folder);
  let secrets = await readSecrets(folder);
  let typed: Secrets = {};
  if (isSecondRun) {
    log.info(`Found ${SETTINGS_FILE}. Your saved answers are filled in.`);
  }

  const chosen = await askSeveral<SectionName>(
    "What do you want to change? Everything else keeps its current value.",
    SECTION_CHOICES,
    isSecondRun ? [] : ["names", "look", "hosting"],
  );
  for (const name of chosen) {
    if (name === "hosting") {
      ({ settings, secrets, typed } = await askHosting(settings, secrets));
    } else {
      settings = await SECTIONS[name].ask(settings, folder);
    }
  }

  await checkFolder(folder, settings);
  note(summary(settings), "Your copy");
  if (!(await askYesNo(`Save this in ${folder}?`, true))) {
    return undefined;
  }
  await save(folder, settings, typed);
  const context = { ...(await buildFolder(folder, settings)), secrets };
  log.success(`Saved, and built the pages in ${context.site}`);

  const canPublish =
    settings.hosting.host !== "cloudflare" ||
    secrets.CLOUDFLARE_API_TOKEN !== undefined;
  const published =
    canPublish && (await publish(context, { dryRun: false, agreed: false }));
  const adapter = HOST_ADAPTERS[settings.hosting.host];
  if (published) {
    log.success(`Online at ${adapter.liveAt(settings)}`);
  } else {
    log.step(adapter.nextStep(context));
  }
  const place = relative(process.cwd(), folder);
  return { folder, commandPrefix: place === "" ? "" : `cd "${place}" && ` };
}
