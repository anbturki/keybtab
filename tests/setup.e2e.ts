import { afterAll, beforeAll, expect, test } from "bun:test";
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  stat,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { stripVTControlCharacters } from "node:util";

const CLI = resolve("dist/cli.js");
const KEYS = {
  enter: "\r",
  space: " ",
  down: "\x1b[B",
  clear: "\x15",
  stop: "\x03",
} as const;
const STOPPED = 130;
const WAIT_MS = 20_000;

let workspace: string;

beforeAll(async () => {
  workspace = await mkdtemp(join(tmpdir(), "keybtab-e2e-"));
});

afterAll(async () => {
  await rm(workspace, { recursive: true, force: true });
});

function openTerminal(args: string[]) {
  const decoder = new TextDecoder();
  let screen = "";
  const child = Bun.spawn(["node", CLI, ...args], {
    cwd: workspace,
    env: { ...process.env, TERM: "xterm-256color" },
    terminal: {
      cols: 120,
      rows: 50,
      data: (_terminal, data) => {
        screen += stripVTControlCharacters(
          decoder.decode(data, { stream: true }),
        );
      },
    },
  });

  async function answer(question: string, keys: string): Promise<void> {
    const deadline = Date.now() + WAIT_MS;
    while (!screen.includes(question)) {
      if (Date.now() > deadline) {
        throw new Error(`No question "${question}" in:\n${screen}`);
      }
      await Bun.sleep(20);
    }
    screen = screen.slice(screen.indexOf(question) + question.length);
    await Bun.sleep(100);
    child.terminal?.write(keys);
  }

  return { answer, finished: () => child.exited };
}

async function savedSettings(folder: string): Promise<unknown> {
  const path = join(workspace, folder, "keybtab.json");
  return JSON.parse(await readFile(path, "utf8"));
}

test("answers become private settings and finished pages", async () => {
  const wizard = openTerminal(["setup", "school"]);
  await wizard.answer("What do you want to change", KEYS.enter);
  await wizard.answer("Site name in Arabic", `${KEYS.clear}مدرسة${KEYS.enter}`);
  await wizard.answer("Site name in English", `${KEYS.clear}<b>${KEYS.enter}`);
  await wizard.answer("Short line after the name", KEYS.enter);
  await wizard.answer("The same line", KEYS.enter);
  await wizard.answer("results, in Arabic", KEYS.enter);
  await wizard.answer("results, in English", KEYS.enter);
  await wizard.answer("Colour", KEYS.down + KEYS.enter);
  await wizard.answer("Language of the menus", KEYS.down + KEYS.enter);
  await wizard.answer("Let visitors switch", KEYS.enter);
  await wizard.answer("Appearance", KEYS.enter);
  await wizard.answer("Let visitors change", KEYS.enter);
  await wizard.answer("Where will your copy live", KEYS.enter);
  await wizard.answer("Do you know the address", "y");
  await wizard.answer("Address", `https://school.example.com${KEYS.enter}`);
  await wizard.answer("Save this in", KEYS.enter);
  expect(await wizard.finished()).toBe(0);

  expect(await savedSettings("school")).toEqual({
    name: { ar: "مدرسة", en: "<b>" },
    address: "https://school.example.com",
    colors: { brand: "#14a89a", brandDeep: "#0f766e" },
    language: { default: "en" },
  });
  const settingsFile = join(workspace, "school/keybtab.json");
  expect((await stat(settingsFile)).mode & 0o777).toBe(0o600);

  const home = await readFile(
    join(workspace, "school/site/index.html"),
    "utf8",
  );
  expect(home).toContain('<html lang="en" dir="ltr"');
  expect(home).toContain("<title>&lt;b&gt;: ");
  expect(home).toContain('rel="canonical" href="https://school.example.com"');
}, 60_000);

test("stopping half way keeps the saved settings", async () => {
  const before = await savedSettings("school");
  const wizard = openTerminal(["setup", "school"]);
  await wizard.answer("What do you want to change", KEYS.space + KEYS.enter);
  await wizard.answer("Site name in Arabic", `${KEYS.clear}x${KEYS.enter}`);
  await wizard.answer("Site name in English", KEYS.stop);
  expect(await wizard.finished()).toBe(STOPPED);
  expect(await savedSettings("school")).toEqual(before);
}, 60_000);

function setupWithoutTerminal(folder: string, host: string) {
  const args = ["setup", folder, "--yes", "--set", `hosting.host=${host}`];
  return Bun.spawn(["node", CLI, ...args], {
    cwd: workspace,
    env: { ...process.env, CLOUDFLARE_API_TOKEN: "from-environment" },
    stdin: "ignore",
    stdout: "ignore",
    stderr: "ignore",
  }).exited;
}

test("someone's own files are left alone", async () => {
  const own = join(workspace, "own");
  const elsewhere = join(workspace, "elsewhere.txt");
  await mkdir(join(own, "site"), { recursive: true });
  await writeFile(elsewhere, "mine");

  await writeFile(join(own, "Dockerfile"), "FROM mine");
  expect(await setupWithoutTerminal("own", "docker")).toBe(1);
  expect(await readFile(join(own, "Dockerfile"), "utf8")).toBe("FROM mine");

  await symlink(elsewhere, join(own, "wrangler.jsonc"));
  expect(await setupWithoutTerminal("own", "cloudflare")).toBe(1);
  expect(await readFile(elsewhere, "utf8")).toBe("mine");

  await writeFile(join(own, "site/settings.js"), "mine");
  expect(await setupWithoutTerminal("own", "folder")).toBe(1);
  expect(await readFile(join(own, "site/settings.js"), "utf8")).toBe("mine");
  expect(await Bun.file(join(own, "keybtab.json")).exists()).toBe(false);
}, 60_000);

test("a token from the environment is not saved", async () => {
  expect(await setupWithoutTerminal("cloud", "cloudflare")).toBe(0);
  expect(await Bun.file(join(workspace, "cloud/.env")).exists()).toBe(false);
}, 60_000);

test("without a terminal, a wrong setting writes nothing", async () => {
  const args = ["setup", "script", "--yes", "--set", "hosting.host=ftp"];
  const child = Bun.spawn(["node", CLI, ...args], {
    cwd: workspace,
    stdin: "ignore",
    stdout: "pipe",
    stderr: "pipe",
  });
  expect(await child.exited).toBe(1);
  expect(await new Response(child.stdout).text()).toContain(
    "hosting.host: must be one of folder, cloudflare, docker",
  );
  expect(await Bun.file(join(workspace, "script/keybtab.json")).exists()).toBe(
    false,
  );
}, 60_000);
