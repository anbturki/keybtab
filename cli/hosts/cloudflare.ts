import type { Settings } from "@/lib/settings/schema";
import { UserError } from "../errors";
import { WRITTEN_BY } from "../files";
import type { Secrets } from "../folder";
import { SECRETS_FILE, SITE_DIR } from "../paths";
import { run } from "../run";
import { findZone, listWorkers, workerOnDomain } from "./cloudflare-api";
import type { HostAdapter, PublishContext } from "./port";

const WRANGLER = "wrangler@4.177.0";
const CONFIG_FILE = "wrangler.jsonc";
const WRANGLER_ENV = {
  WRANGLER_SEND_METRICS: "false",
  WRANGLER_HIDE_BANNER: "true",
} as const;
const COMPATIBILITY_DATE = "2026-11-04";

function wranglerConfig({ hosting }: Settings): string {
  const { worker, domain } = hosting;
  const config = {
    name: worker,
    compatibility_date: COMPATIBILITY_DATE,
    workers_dev: domain === null,
    preview_urls: false,
    routes: domain === null ? [] : [{ pattern: domain, custom_domain: true }],
    assets: {
      directory: `./${SITE_DIR}`,
      html_handling: "auto-trailing-slash",
      not_found_handling: "404-page",
    },
  };
  return `// ${WRITTEN_BY}.\n${JSON.stringify(config, null, 2)}\n`;
}

function credentials(secrets: Secrets): { token: string; account: string } {
  const token = secrets.CLOUDFLARE_API_TOKEN;
  const account = secrets.CLOUDFLARE_ACCOUNT_ID;
  if (token === undefined || account === undefined) {
    throw new UserError(
      `Cloudflare needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID. Run "keybtab setup", or put them in ${SECRETS_FILE} or the environment.`,
    );
  }
  return { token, account };
}

async function domainStep(
  token: string,
  account: string,
  worker: string,
  domain: string,
): Promise<string> {
  const zone = await findZone(token, account, domain);
  if (zone === undefined) {
    throw new UserError(
      `${domain} does not belong to a site in this Cloudflare account, or the token may not read it (Zone: Read).`,
    );
  }
  const current = await workerOnDomain(token, account, domain);
  if (current === worker) {
    return `Keep ${domain} on this Worker`;
  }
  if (current !== undefined) {
    return `MOVE ${domain} away from the Worker "${current}", which answers there now`;
  }
  return `Point ${domain} at this Worker: a DNS record and certificate in ${zone}. If that name already has a record, it is replaced`;
}

async function plan({ settings, secrets }: PublishContext) {
  const { token, account } = credentials(secrets);
  const { worker, domain } = settings.hosting;
  const workers = await listWorkers(token, account);
  const steps = [
    `Account ${account}`,
    workers.includes(worker)
      ? `REPLACE the existing Worker "${worker}"`
      : `Create the Worker "${worker}"`,
    domain === null
      ? "Turn on its free workers.dev address"
      : await domainStep(token, account, worker, domain),
  ];
  return { steps, question: "Put this online now?" };
}

export const cloudflare: HostAdapter = {
  label: "Cloudflare Workers",
  hint: "free for a site like this, with your own domain or a workers.dev one",
  files: (settings) => ({ [CONFIG_FILE]: wranglerConfig(settings) }),
  plan,
  publish: async ({ folder, secrets }, dryRun) => {
    const command = ["--yes", WRANGLER, "deploy", "--config", CONFIG_FILE];
    if (dryRun) {
      await run("npx", [...command, "--dry-run"], {
        cwd: folder,
        env: WRANGLER_ENV,
      });
      return;
    }
    const { token, account } = credentials(secrets);
    await run("npx", command, {
      cwd: folder,
      env: {
        CLOUDFLARE_API_TOKEN: token,
        CLOUDFLARE_ACCOUNT_ID: account,
        ...WRANGLER_ENV,
      },
    });
  },
  liveAt: ({ address, hosting }) => {
    const ownAddress = hosting.domain && `https://${hosting.domain}`;
    return address ?? ownAddress ?? "the workers.dev address shown above";
  },
  nextStep: () => 'Put it online with "keybtab deploy".',
};
