import { join } from "node:path";
import { confirm, log, note } from "@clack/prompts";
import type { Settings } from "@/lib/settings/schema";
import { UserError } from "./errors";
import { refuseUnlessOurs, replaceFile } from "./files";
import { readSecrets } from "./folder";
import { HOST_ADAPTERS } from "./hosts";
import type { PublishContext } from "./hosts/port";
import { SITE_DIR } from "./paths";
import { answered, isInteractive } from "./prompts";
import { buildSite, checkSite } from "./site/build";

/** Stops before anything is written when a build could not finish safely. */
export async function checkFolder(
  folder: string,
  settings: Settings,
): Promise<void> {
  await checkSite(folder, join(folder, SITE_DIR), settings);
  const files = HOST_ADAPTERS[settings.hosting.host].files(settings);
  for (const name of Object.keys(files)) {
    await refuseUnlessOurs(join(folder, name));
  }
}

export async function buildFolder(
  folder: string,
  settings: Settings,
): Promise<PublishContext> {
  const site = join(folder, SITE_DIR);
  await checkFolder(folder, settings);
  await buildSite(folder, site, settings);
  const files = HOST_ADAPTERS[settings.hosting.host].files(settings);
  await Promise.all(
    Object.entries(files).map(([name, content]) =>
      replaceFile(join(folder, name), content),
    ),
  );
  return { folder, site, settings, secrets: await readSecrets(folder) };
}

interface PublishOptions {
  dryRun: boolean;
  agreed: boolean;
}

/** Shows the plan, asks, then publishes. Returns whether it was published. */
export async function publish(
  context: PublishContext,
  { dryRun, agreed }: PublishOptions,
): Promise<boolean> {
  const adapter = HOST_ADAPTERS[context.settings.hosting.host];
  if (dryRun) {
    await adapter.publish(context, true);
    log.success("Checked. Nothing was published.");
    return false;
  }
  const plan = await adapter.plan(context);
  if (plan === undefined) {
    return false;
  }
  note(plan.steps.join("\n"), "This will");
  if (!agreed && !isInteractive()) {
    throw new UserError("Add --yes to agree to this without a terminal.");
  }
  const goAhead =
    agreed ||
    answered(await confirm({ message: plan.question, initialValue: false }));
  if (!goAhead) {
    return false;
  }
  await adapter.publish(context, false);
  return true;
}
