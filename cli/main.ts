import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { cancel, log, outro } from "@clack/prompts";
import packageJson from "../package.json" with { type: "json" };
import { Cancelled, UserError } from "./errors";
import { checkSettings, readSettings } from "./folder";
import { HOST_ADAPTERS } from "./hosts";
import { SETTINGS_FILE, SITE_DIR } from "./paths";
import { isInteractive } from "./prompts";
import { buildFolder, checkFolder, publish } from "./publish";
import { serveSite } from "./serve";
import { withAssignments } from "./settings-path";
import { buildSite } from "./site/build";
import { save, setup } from "./wizard/setup";

const COMMANDS = ["start", "setup", "build", "deploy", "check"] as const;
type Command = (typeof COMMANDS)[number];

const HELP = `Keybtab ${packageJson.version}: learn to touch type in Arabic

  npx @aliturki/keybtab                 Open it on this computer
  npx @aliturki/keybtab setup [folder]  Make your own copy: name, colours, lessons, hosting
  npx @aliturki/keybtab build [folder]  Write the finished site to ${SITE_DIR}/
  npx @aliturki/keybtab deploy [folder] Put it online, after showing what will change
  npx @aliturki/keybtab check [folder]  Check ${SETTINGS_FILE}

Options
  --port <number>      start: use this port instead of a free one from 3570 to 3579
  --set <name=value>   setup: change one setting, may be repeated
  --yes                setup, deploy: ask nothing
  --dry-run            deploy: check everything, publish nothing
  --version, --help

Every setting is explained at https://keybtab.aliturki.com/docs/configuration`;

const OPTIONS = {
  port: { type: "string" },
  set: { type: "string", multiple: true },
  yes: { type: "boolean", short: "y" },
  "dry-run": { type: "boolean" },
  help: { type: "boolean", short: "h" },
  version: { type: "boolean", short: "v" },
} as const;

type Flags = ReturnType<
  typeof parseArgs<{ options: typeof OPTIONS; allowPositionals: true }>
>["values"];

function portFrom(text: string | undefined): number | undefined {
  if (text === undefined) {
    return undefined;
  }
  const port = Number(text);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new UserError("--port must be a number from 1 to 65535.");
  }
  return port;
}

const STOP_SIGNALS = ["SIGINT", "SIGTERM", "SIGHUP"] as const;

function untilStopped(): Promise<void> {
  return new Promise((resolve) => {
    for (const signal of STOP_SIGNALS) {
      process.once(signal, () => resolve());
    }
  });
}

async function start(folder: string, flags: Flags): Promise<void> {
  const port = portFrom(flags.port);
  const settings = await readSettings(folder);
  const stopped = untilStopped();
  const workspace = await mkdtemp(join(tmpdir(), "keybtab-"));
  try {
    const site = join(workspace, SITE_DIR);
    await buildSite(folder, site, settings);
    const running = await serveSite(site, port);
    log.success(`${settings.name.en} is ready: ${running.address}`);
    log.info("Only this computer can open it. Press Ctrl+C to stop.");
    await stopped;
    await running.close();
  } finally {
    await rm(workspace, { recursive: true, force: true });
  }
}

async function runSetup(
  folder: string | undefined,
  flags: Flags,
): Promise<void> {
  if (flags.yes || flags.set !== undefined) {
    const place = resolve(folder ?? ".");
    const current = await readSettings(place);
    const next = withAssignments(current, flags.set ?? []);
    const settings = checkSettings(next, "--set");
    await checkFolder(place, settings);
    await save(place, settings, {});
    const context = await buildFolder(place, settings);
    log.success(`Saved, and built the pages in ${context.site}`);
    log.step(HOST_ADAPTERS[settings.hosting.host].nextStep(context));
    return;
  }
  if (!isInteractive()) {
    throw new UserError(
      "The questions need a terminal. Without one, use --yes and --set name=value.",
    );
  }
  const result = await setup(folder);
  outro(
    result === undefined
      ? "Nothing was saved."
      : `See it here: ${result.commandPrefix}npx @aliturki/keybtab`,
  );
}

async function build(folder: string): Promise<void> {
  const settings = await readSettings(folder);
  const context = await buildFolder(folder, settings);
  log.success(`Built the pages in ${context.site}`);
  log.step(HOST_ADAPTERS[settings.hosting.host].nextStep(context));
}

async function deploy(folder: string, flags: Flags): Promise<void> {
  const settings = await readSettings(folder);
  const context = await buildFolder(folder, settings);
  const adapter = HOST_ADAPTERS[settings.hosting.host];
  const published = await publish(context, {
    dryRun: flags["dry-run"] === true,
    agreed: flags.yes === true,
  });
  if (published) {
    log.success(`Online at ${adapter.liveAt(settings)}`);
  } else if (!flags["dry-run"]) {
    log.step(adapter.nextStep(context));
  }
}

async function check(folder: string): Promise<void> {
  await readSettings(folder);
  log.success(`${join(folder, SETTINGS_FILE)} is fine.`);
}

function isCommand(word: string): word is Command {
  return COMMANDS.some((command) => command === word);
}

async function dispatch(args: string[]): Promise<void> {
  const { values: flags, positionals } = parseArgs({
    args,
    options: OPTIONS,
    allowPositionals: true,
  });
  if (flags.help) {
    process.stdout.write(`${HELP}\n`);
    return;
  }
  if (flags.version) {
    process.stdout.write(`${packageJson.version}\n`);
    return;
  }
  const [word = "start", place] = positionals;
  if (!isCommand(word)) {
    throw new UserError(
      `"${word}" is not a command. See: npx @aliturki/keybtab --help`,
    );
  }
  const folder = resolve(place ?? ".");
  switch (word) {
    case "start":
      return start(folder, flags);
    case "setup":
      return runSetup(place, flags);
    case "build":
      return build(folder);
    case "deploy":
      return deploy(folder, flags);
    case "check":
      return check(folder);
  }
}

function isUsageError(error: unknown): error is Error {
  return (
    error instanceof Error &&
    "code" in error &&
    String(error.code).startsWith("ERR_PARSE_ARGS")
  );
}

try {
  await dispatch(process.argv.slice(2));
} catch (error) {
  if (error instanceof Cancelled) {
    cancel("Stopped. Nothing more was changed.");
    process.exitCode = 130;
  } else if (error instanceof UserError || isUsageError(error)) {
    log.error(error.message);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
