import { confirm, multiselect, select, text } from "@clack/prompts";
import type { Settings } from "@/lib/settings/schema";
import { answered } from "../prompts";
import { problemWith } from "../settings-path";

export async function askText(
  settings: Settings,
  name: string,
  message: string,
  current: string,
  placeholder?: string,
): Promise<string> {
  const answer = await text({
    message,
    initialValue: current,
    placeholder,
    validate: (value) => problemWith(settings, name, value ?? ""),
  });
  return answered(answer);
}

export async function askNumber(
  settings: Settings,
  name: string,
  message: string,
  current: number,
): Promise<number> {
  const toNumber = (value: string | undefined) =>
    value === undefined || value.trim() === "" ? undefined : Number(value);
  const answer = await text({
    message,
    initialValue: String(current),
    validate: (value) => problemWith(settings, name, toNumber(value) ?? null),
  });
  return Number(answered(answer));
}

export async function askYesNo(
  message: string,
  current: boolean,
): Promise<boolean> {
  return answered(await confirm({ message, initialValue: current }));
}

export interface Choice<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

export async function askChoice<T extends string>(
  message: string,
  choices: readonly Choice<T>[],
  current: T,
): Promise<T> {
  const answer = await select<string>({
    message,
    options: [...choices],
    initialValue: current,
  });
  return answered(answer) as T;
}

export async function askSeveral<T extends string>(
  message: string,
  choices: readonly Choice<T>[],
  current: readonly T[],
  required = false,
): Promise<T[]> {
  const answer = await multiselect<string>({
    message,
    options: [...choices],
    initialValues: [...current],
    required,
    maxItems: 12,
  });
  const picked = new Set(answered(answer));
  return choices.map(({ value }) => value).filter((value) => picked.has(value));
}
