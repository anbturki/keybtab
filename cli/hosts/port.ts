import type { Settings } from "@/lib/settings/schema";
import type { Secrets } from "../folder";

export interface PublishContext {
  folder: string;
  site: string;
  settings: Settings;
  secrets: Secrets;
}

export interface PublishPlan {
  /** One line per thing that will be created or changed. */
  steps: string[];
  /** Asked before anything happens. */
  question: string;
}

/** A place a finished site can live. One adapter per file in this folder. */
export interface HostAdapter {
  label: string;
  hint: string;
  /** Files written beside the site so other tools can publish it too. */
  files: (settings: Settings) => Record<string, string>;
  /** Undefined when there is nothing for keybtab to run. */
  plan: (context: PublishContext) => Promise<PublishPlan | undefined>;
  publish: (context: PublishContext, dryRun: boolean) => Promise<void>;
  /** Where the site answers once it is published. */
  liveAt: (settings: Settings) => string;
  /** What to do next, shown after a build. */
  nextStep: (context: PublishContext) => string;
}
