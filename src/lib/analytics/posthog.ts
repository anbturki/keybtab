import type { PostHog } from "posthog-js";
import { POSTHOG_CLOUD } from "@/lib/settings/choices";
import { pageSettings } from "@/lib/settings/page-settings";
import type { Settings } from "@/lib/settings/schema";

export const ANALYTICS_EVENTS = {
  lessonFinished: "lesson_finished",
  gameFinished: "game_finished",
  videoFinished: "video_finished",
  introFinished: "intro_finished",
} as const;
export type AnalyticsEvent =
  (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];

export const VIDEO_FINISHES = ["ended", "continued"] as const;
export type VideoFinish = (typeof VIDEO_FINISHES)[number];

type EventProperties = Record<string, string | number | boolean>;

let counter: Promise<PostHog> | undefined;

function addressesFor({ posthogRegion, posthogAddress }: Settings["visits"]) {
  if (posthogRegion === "own") {
    return { api: posthogAddress ?? "", app: posthogAddress ?? "" };
  }
  return POSTHOG_CLOUD[posthogRegion];
}

async function load(key: string, visits: Settings["visits"]) {
  const { default: posthog } = await import("posthog-js");
  const { api, app } = addressesFor(visits);
  posthog.init(key, {
    api_host: api,
    ui_host: app,
    defaults: "2026-08-30",
    person_profiles: "always",
    disable_session_recording: true,
  });
  return posthog;
}

/** Does nothing, and downloads nothing, while visit counting is off. */
export function startCounting(): void {
  const { visits } = pageSettings();
  if (visits.counter === "posthog" && visits.posthogKey !== null) {
    counter = load(visits.posthogKey, visits);
  }
}

export function track(event: AnalyticsEvent, properties: EventProperties) {
  void counter?.then((posthog) => posthog.capture(event, properties));
}
