import type { Settings } from "@/lib/settings/schema";

export const OWN_CHOICE = "own";

export const GOAL_PRESETS: Readonly<
  Record<string, { label: string; hint: string; goals: Settings["goals"] }>
> = {
  gentle: {
    label: "Gentle",
    hint: "5 to 25 words a minute, 85% accuracy, for children",
    goals: {
      accuracy: 85,
      topAccuracy: 95,
      startSpeed: 5,
      lessonsPerExtraWord: 6,
      topSpeed: 25,
      testAccuracy: 88,
      testStartSpeed: 8,
      testSpeedStep: 3,
      testSeconds: 60,
    },
  },
  standard: {
    label: "Standard",
    hint: "8 to 35 words a minute, 90% accuracy",
    goals: {
      accuracy: 90,
      topAccuracy: 97,
      startSpeed: 8,
      lessonsPerExtraWord: 4,
      topSpeed: 35,
      testAccuracy: 92,
      testStartSpeed: 12,
      testSpeedStep: 4,
      testSeconds: 60,
    },
  },
  demanding: {
    label: "Demanding",
    hint: "12 to 50 words a minute, 94% accuracy, for people who type at work",
    goals: {
      accuracy: 94,
      topAccuracy: 98,
      startSpeed: 12,
      lessonsPerExtraWord: 3,
      topSpeed: 50,
      testAccuracy: 95,
      testStartSpeed: 20,
      testSpeedStep: 6,
      testSeconds: 60,
    },
  },
};

export function presetNamed<T>(
  presets: Readonly<Record<string, T>>,
  value: unknown,
  read: (preset: T) => unknown,
): string {
  const wanted = JSON.stringify(value);
  const match = Object.entries(presets).find(
    ([, preset]) => JSON.stringify(read(preset)) === wanted,
  );
  return match?.[0] ?? OWN_CHOICE;
}
