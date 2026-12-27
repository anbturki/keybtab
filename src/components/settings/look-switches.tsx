"use client";

import { Button } from "@/components/ui/button";
import { LANGUAGE_NAMES, LANGUAGES } from "@/lib/i18n/languages";
import { updatePreferences, usePreferences } from "@/lib/preferences/store";
import { THEMES } from "@/lib/settings/choices";
import { useLanguage, useMessages, useSettings } from "@/lib/settings/store";

interface ChoiceRowProps<T extends string> {
  label: string;
  choices: readonly T[];
  names: Readonly<Record<T, string>>;
  current: T;
  onChoose: (choice: T) => void;
}

function ChoiceRow<T extends string>({
  label,
  choices,
  names,
  current,
  onChoose,
}: ChoiceRowProps<T>) {
  return (
    <fieldset className="flex flex-col gap-1.5 py-2 text-sm">
      <legend className="mb-1.5">{label}</legend>
      <span className="flex gap-1">
        {choices.map((choice) => (
          <Button
            key={choice}
            variant={choice === current ? "secondary" : "ghost"}
            size="sm"
            className="flex-1"
            aria-pressed={choice === current}
            onClick={() => onChoose(choice)}
          >
            {names[choice]}
          </Button>
        ))}
      </span>
    </fieldset>
  );
}

export function LookSwitches() {
  const settings = useSettings();
  const { tools } = useMessages();
  const language = useLanguage();
  const theme = usePreferences().theme ?? settings.theme.default;
  return (
    <>
      {settings.language.switcher ? (
        <ChoiceRow
          label={tools.language}
          choices={LANGUAGES}
          names={LANGUAGE_NAMES}
          current={language}
          onChoose={(choice) => updatePreferences({ language: choice })}
        />
      ) : null}
      {settings.theme.switcher ? (
        <ChoiceRow
          label={tools.theme}
          choices={THEMES}
          names={tools.themes}
          current={theme}
          onChoose={(choice) => updatePreferences({ theme: choice })}
        />
      ) : null}
    </>
  );
}
