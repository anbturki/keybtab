import { type Settings, settingsSchema } from "@/lib/settings/schema";
import { UserError } from "./errors";

type Branch = Record<string, unknown>;

function isBranch(value: unknown): value is Branch {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Changes one setting named like "colors.brand", without checking it yet. */
export function withSetting(
  settings: unknown,
  name: string,
  value: unknown,
): unknown {
  const copy: unknown = structuredClone(settings);
  const keys = name.split(".");
  const last = keys.pop();
  let branch: unknown = copy;
  for (const key of keys) {
    branch = isBranch(branch) ? branch[key] : undefined;
  }
  if (last === undefined || !isBranch(branch) || !Object.hasOwn(branch, last)) {
    throw new UserError(`"${name}" is not a setting.`);
  }
  branch[last] = value;
  return copy;
}

/** What is wrong with a value for one setting, or undefined when it is fine. */
export function problemWith(
  settings: Settings,
  name: string,
  value: unknown,
): string | undefined {
  const result = settingsSchema.safeParse(withSetting(settings, name, value));
  const issue = result.error?.issues.find((entry) =>
    entry.path.join(".").startsWith(name),
  );
  return issue === undefined ? undefined : `This ${issue.message}`;
}

const LOOKS_LIKE_JSON = /^(?:[[{"]|-?\d|true$|false$|null$)/;

function parseValue(text: string): unknown {
  if (!LOOKS_LIKE_JSON.test(text)) {
    return text;
  }
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** Applies "name=value" pairs from the command line. */
export function withAssignments(
  settings: Settings,
  assignments: readonly string[],
): unknown {
  return assignments.reduce<unknown>((current, assignment) => {
    const split = assignment.indexOf("=");
    if (split < 1) {
      throw new UserError(`--set needs name=value, not "${assignment}".`);
    }
    const name = assignment.slice(0, split);
    return withSetting(current, name, parseValue(assignment.slice(split + 1)));
  }, settings);
}
