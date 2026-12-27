import { log, password, spinner } from "@clack/prompts";
import { HOSTS } from "@/lib/settings/choices";
import type { Settings } from "@/lib/settings/schema";
import { UserError } from "../errors";
import { environmentSecrets, type SecretName, type Secrets } from "../folder";
import { HOST_ADAPTERS } from "../hosts";
import {
  type CloudflareAccount,
  listAccounts,
  listWorkers,
} from "../hosts/cloudflare-api";
import { answered } from "../prompts";
import { askChoice, askNumber, askText, askYesNo } from "./ask";

export interface HostingAnswers {
  settings: Settings;
  /** What this run works with, from any source. */
  secrets: Secrets;
  /** The part to save. Values that came from the environment are not in it. */
  typed: Secrets;
}

type Credentials = Pick<HostingAnswers, "secrets" | "typed">;

async function askAddress(settings: Settings): Promise<string | null> {
  const known = await askYesNo(
    "Do you know the address people will use? Link previews and search engines need it.",
    settings.address !== null,
  );
  if (!known) {
    log.warn(
      "Skipped: pages will have no link preview picture, canonical address or sitemap.",
    );
    return null;
  }
  return askText(
    settings,
    "address",
    "Address",
    settings.address ?? "",
    "https://typing.example.com",
  );
}

async function askToken(saved: string | undefined): Promise<string> {
  const { CLOUDFLARE_API_TOKEN: fromEnvironment } = environmentSecrets();
  const source =
    fromEnvironment === undefined
      ? "the saved one"
      : "the one in your environment";
  const answer = answered(
    await password({
      message:
        saved === undefined
          ? "Cloudflare API token"
          : `Cloudflare API token (leave empty to use ${source})`,
      validate: (value) =>
        value || saved !== undefined ? undefined : "Paste the token",
    }),
  );
  return answer || (saved ?? "");
}

async function chooseAccount(
  accounts: readonly CloudflareAccount[],
  saved: string | undefined,
): Promise<string> {
  const [first] = accounts;
  if (first === undefined) {
    throw new UserError(
      "This token cannot see any account. It needs Account Settings: Read.",
    );
  }
  if (accounts.length === 1) {
    return first.id;
  }
  return askChoice(
    "Cloudflare account",
    accounts.map(({ id, name }) => ({ value: id, label: name })),
    saved ?? first.id,
  );
}

function withoutEnvironment(secrets: Secrets): Secrets {
  const environment = environmentSecrets();
  const isTyped = ([name, value]: [string, string]) =>
    environment[name as SecretName] !== value;
  return Object.fromEntries(Object.entries(secrets).filter(isTyped));
}

async function askCredentials(saved: Secrets): Promise<Credentials> {
  log.info(
    [
      "The token lets this computer put the site on your Cloudflare account.",
      'Create one at https://dash.cloudflare.com/profile/api-tokens with the template "Edit Cloudflare Workers".',
      "What you type is saved in .env in your folder, readable only by you. A token from your environment is not saved.",
    ].join("\n"),
  );
  while (true) {
    const token = await askToken(saved.CLOUDFLARE_API_TOKEN);
    const progress = spinner();
    progress.start("Checking the token with Cloudflare");
    try {
      const accounts = await listAccounts(token);
      progress.stop("Cloudflare accepted the token");
      const account = await chooseAccount(
        accounts,
        saved.CLOUDFLARE_ACCOUNT_ID,
      );
      await listWorkers(token, account);
      const secrets = {
        CLOUDFLARE_API_TOKEN: token,
        CLOUDFLARE_ACCOUNT_ID: account,
      };
      return { secrets, typed: withoutEnvironment(secrets) };
    } catch (error) {
      if (!(error instanceof UserError)) {
        throw error;
      }
      progress.error(error.message);
    }
    if (!(await askYesNo("Try another token? No skips this step.", true))) {
      return { secrets: saved, typed: {} };
    }
  }
}

async function askCloudflare(
  settings: Settings,
  saved: Secrets,
): Promise<HostingAnswers> {
  const next = structuredClone(settings);
  const { hosting } = next;
  hosting.worker = await askText(
    next,
    "hosting.worker",
    "Worker name, the name Cloudflare shows for this site",
    hosting.worker,
  );
  const ownDomain = await askYesNo(
    "Use your own domain? It must already be on your Cloudflare account. No gives a free workers.dev address.",
    hosting.domain !== null,
  );
  if (ownDomain) {
    hosting.domain = await askText(
      next,
      "hosting.domain",
      "Domain",
      hosting.domain ?? "",
      "typing.example.com",
    );
    next.address = `https://${hosting.domain}`;
  } else {
    hosting.domain = null;
    next.address = await askAddress(next);
  }
  const hasToken = saved.CLOUDFLARE_API_TOKEN !== undefined;
  const connect = await askYesNo(
    hasToken
      ? "Check or change the saved Cloudflare token?"
      : "Connect your Cloudflare account now? Without it you can build the site but not put it online from here.",
    !hasToken,
  );
  const credentials = connect
    ? await askCredentials(saved)
    : { secrets: saved, typed: {} };
  return {
    settings: next,
    ...credentials,
  };
}

export async function askHosting(
  settings: Settings,
  saved: Secrets,
): Promise<HostingAnswers> {
  const next = structuredClone(settings);
  next.hosting.host = await askChoice(
    "Where will your copy live?",
    HOSTS.map((value) => ({
      value,
      label: HOST_ADAPTERS[value].label,
      hint: HOST_ADAPTERS[value].hint,
    })),
    next.hosting.host,
  );
  if (next.hosting.host === "cloudflare") {
    return askCloudflare(next, saved);
  }
  next.address = await askAddress(next);
  if (next.hosting.host === "docker") {
    next.hosting.dockerPort = await askNumber(
      next,
      "hosting.dockerPort",
      "Port on this machine",
      next.hosting.dockerPort,
    );
  }
  return { settings: next, secrets: saved, typed: {} };
}
