"use client";

import { useId, useState } from "react";
import { LANGUAGE_NAMES, LANGUAGES, type Language } from "@/lib/i18n/languages";
import { HOSTS, type Host, THEMES, type Theme } from "@/lib/settings/choices";
import { COLOR_PRESETS } from "@/lib/settings/colors";
import { Command } from "./command";
import styles from "./setup-builder.module.css";

const FIRST_COLOR = "blue";
const LONGEST_NAME = 60;

const THEME_NAMES: Readonly<Record<Theme, string>> = {
  light: "Light",
  dark: "Dark",
  system: "Match the device",
};

const HOST_NAMES: Readonly<Record<Host, string>> = {
  folder: "A folder of files",
  cloudflare: "Cloudflare Workers",
  docker: "Docker",
};

interface Answers {
  name: string;
  arabicName: string;
  color: string;
  language: Language;
  theme: Theme;
  host: Host;
}

const DEFAULTS: Answers = {
  name: "",
  arabicName: "",
  color: FIRST_COLOR,
  language: "ar",
  theme: "light",
  host: "folder",
};

function quoted(value: string): string {
  return `'${value.replaceAll("'", "'\\''")}'`;
}

function commandFor(answers: Answers): string {
  const colors = COLOR_PRESETS[answers.color]?.colors;
  const changes: [string, string | undefined, boolean][] = [
    ["name.en", answers.name.trim(), answers.name.trim() !== ""],
    ["name.ar", answers.arabicName.trim(), answers.arabicName.trim() !== ""],
    ["colors.brand", colors?.brand, answers.color !== FIRST_COLOR],
    ["colors.brandDeep", colors?.brandDeep, answers.color !== FIRST_COLOR],
    ["language.default", answers.language, answers.language !== "ar"],
    ["theme.default", answers.theme, answers.theme !== "light"],
    ["hosting.host", answers.host, answers.host !== "folder"],
  ];
  const flags = changes
    .filter(([, , isChanged]) => isChanged)
    .map(([setting, value]) => `--set ${quoted(`${setting}=${value}`)}`);
  return ["npx @aliturki/keybtab setup my-copy --yes", ...flags].join(" ");
}

interface SelectProps<T extends string> {
  label: string;
  value: T;
  options: readonly T[];
  names: Readonly<Record<T, string>>;
  onChange: (value: T) => void;
}

function Select<T extends string>({
  label,
  value,
  options,
  names,
  onChange,
}: SelectProps<T>) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value}
        onChange={(event) => {
          const chosen = options.find((name) => name === event.target.value);
          if (chosen !== undefined) {
            onChange(chosen);
          }
        }}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {names[option]}
          </option>
        ))}
      </select>
    </div>
  );
}

export function SetupBuilder() {
  const [answers, setAnswers] = useState(DEFAULTS);
  const id = useId();
  const change = (part: Partial<Answers>) =>
    setAnswers({ ...answers, ...part });

  return (
    <div className={styles.builder}>
      <div className={styles.fields}>
        <div className={styles.field}>
          <label htmlFor={`${id}-name`}>Name in English</label>
          <input
            id={`${id}-name`}
            value={answers.name}
            maxLength={LONGEST_NAME}
            placeholder="Keybtab"
            onChange={(event) => change({ name: event.target.value })}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-arabic`}>Name in Arabic</label>
          <input
            id={`${id}-arabic`}
            value={answers.arabicName}
            maxLength={LONGEST_NAME}
            placeholder="الكيبتاب"
            lang="ar"
            dir="rtl"
            onChange={(event) => change({ arabicName: event.target.value })}
          />
        </div>
        <fieldset className={styles.colors}>
          <legend>Colour</legend>
          {Object.entries(COLOR_PRESETS).map(([value, { label, colors }]) => (
            <label key={value} title={label}>
              <input
                type="radio"
                name={`${id}-color`}
                value={value}
                checked={answers.color === value}
                aria-label={label}
                onChange={() => change({ color: value })}
              />
              <span
                style={{
                  background: colors.brand,
                  boxShadow: `inset 0 -5px 0 ${colors.brandDeep}`,
                }}
              />
            </label>
          ))}
        </fieldset>
        <Select
          label="Menu language"
          value={answers.language}
          options={LANGUAGES}
          names={LANGUAGE_NAMES}
          onChange={(language) => change({ language })}
        />
        <Select
          label="Appearance"
          value={answers.theme}
          options={THEMES}
          names={THEME_NAMES}
          onChange={(theme) => change({ theme })}
        />
        <Select
          label="Where it lives"
          value={answers.host}
          options={HOSTS}
          names={HOST_NAMES}
          onChange={(host) => change({ host })}
        />
      </div>
      <Command text={commandFor(answers)} />
    </div>
  );
}
