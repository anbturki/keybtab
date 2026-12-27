import type { Finger } from "./layout";

export const FINGER_GROUPS = [
  "pinky",
  "ring",
  "middle",
  "index",
  "thumb",
] as const;
export type FingerGroup = (typeof FINGER_GROUPS)[number];

export interface ZonePaint {
  fill: string;
  line: string;
}

export const GROUP_ZONES: Record<FingerGroup, ZonePaint> = {
  pinky: { fill: "var(--zone-pinky)", line: "var(--zone-pinky-line)" },
  ring: { fill: "var(--zone-ring)", line: "var(--zone-ring-line)" },
  middle: { fill: "var(--zone-middle)", line: "var(--zone-middle-line)" },
  index: { fill: "var(--zone-index)", line: "var(--zone-index-line)" },
  thumb: { fill: "var(--zone-thumb)", line: "var(--zone-thumb-line)" },
};

const FINGER_GROUP: Record<Finger, FingerGroup> = {
  "left-pinky": "pinky",
  "left-ring": "ring",
  "left-middle": "middle",
  "left-index": "index",
  "right-index": "index",
  "right-middle": "middle",
  "right-ring": "ring",
  "right-pinky": "pinky",
  thumb: "thumb",
};

export function groupOf(finger: Finger): FingerGroup {
  return FINGER_GROUP[finger];
}

export function zoneFor(finger: Finger): ZonePaint {
  return GROUP_ZONES[groupOf(finger)];
}
