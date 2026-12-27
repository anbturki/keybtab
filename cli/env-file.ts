import { parseEnv } from "node:util";
import { UserError } from "./errors";

const ASSIGNMENT =
  /^([ \t]*(?:export[ \t]+)?)([\w.-]+)([ \t]*=[ \t]*)("[^"]*"|'[^']*'|`[^`]*`|[^\r\n#]*?(?=[ \t]*(?:#|$)))/gm;

/** Changes the named values and leaves every other byte of the text as it is. */
export function withEnvValues(
  text: string,
  values: Readonly<Record<string, string>>,
): string {
  const missing = new Set(Object.keys(values));
  const changed = text.replace(
    ASSIGNMENT,
    (whole, start: string, name: string, equals: string) => {
      if (!Object.hasOwn(values, name)) {
        return whole;
      }
      missing.delete(name);
      return `${start}${name}${equals}${values[name]}`;
    },
  );
  const newline = text.includes("\r\n") ? "\r\n" : "\n";
  const needsBreak = missing.size > 0 && !/(?:^|\n)$/.test(changed);
  const added = [...missing].map((name) => `${name}=${values[name]}${newline}`);
  const result = [changed, needsBreak ? newline : "", ...added].join("");

  const saved = parseEnv(result);
  const lost = Object.keys(values).filter(
    (name) => saved[name] !== values[name],
  );
  if (lost.length > 0) {
    throw new UserError(
      `Could not add ${lost.join(", ")} to your .env file, so it was left alone. Look for a quote that is never closed.`,
    );
  }
  return result;
}
