export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];

export const PACES = ["slow", "normal", "fast"] as const;
export type Pace = (typeof PACES)[number];

export const PACE_FACTORS: Readonly<Record<Pace, number>> = {
  slow: 0.7,
  normal: 1,
  fast: 1.35,
};

export const COUNTERS = ["none", "posthog"] as const;
export type Counter = (typeof COUNTERS)[number];

export const POSTHOG_REGIONS = ["us", "eu", "own"] as const;
export type PosthogRegion = (typeof POSTHOG_REGIONS)[number];

export const POSTHOG_CLOUD: Readonly<
  Record<Exclude<PosthogRegion, "own">, { api: string; app: string }>
> = {
  us: { api: "https://us.i.posthog.com", app: "https://us.posthog.com" },
  eu: { api: "https://eu.i.posthog.com", app: "https://eu.posthog.com" },
};

export const HOSTS = ["folder", "cloudflare", "docker"] as const;
export type Host = (typeof HOSTS)[number];
