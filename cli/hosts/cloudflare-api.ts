import * as z from "zod/mini";
import { UserError } from "../errors";

const API = "https://api.cloudflare.com/client/v4";
const TIMEOUT_MS = 15_000;

const replySchema = z.object({
  success: z.boolean(),
  errors: z.optional(z.array(z.object({ message: z.string() }))),
  result: z.unknown(),
});

const accountsSchema = z.array(z.object({ id: z.string(), name: z.string() }));
const scriptsSchema = z.array(z.object({ id: z.string() }));
const zonesSchema = z.array(
  z.object({ name: z.string(), account: z.object({ id: z.string() }) }),
);
const domainsSchema = z.array(
  z.object({ hostname: z.string(), service: z.string() }),
);

export type CloudflareAccount = z.infer<typeof accountsSchema>[number];

async function get<T extends z.ZodMiniType>(
  token: string,
  path: string,
  schema: T,
): Promise<z.output<T>> {
  let response: Response;
  try {
    response = await fetch(`${API}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new UserError("Could not reach Cloudflare. Check your connection.");
  }
  const reply = replySchema.safeParse(
    await response.json().catch(() => undefined),
  );
  if (!reply.success || !reply.data.success) {
    const reasons = reply.data?.errors?.map((error) => error.message) ?? [];
    throw new UserError(
      `Cloudflare refused: ${reasons.join(", ") || `status ${response.status}`}`,
    );
  }
  return schema.parse(reply.data.result);
}

export function listAccounts(token: string): Promise<CloudflareAccount[]> {
  return get(token, "/accounts?per_page=50", accountsSchema);
}

export async function listWorkers(
  token: string,
  accountId: string,
): Promise<string[]> {
  const path = `/accounts/${accountId}/workers/scripts`;
  const scripts = await get(token, path, scriptsSchema);
  return scripts.map((script) => script.id);
}

/** The zone that can hold `domain`, trying the longest name first. */
export async function findZone(
  token: string,
  accountId: string,
  domain: string,
): Promise<string | undefined> {
  const labels = domain.split(".");
  for (let start = 0; start < labels.length - 1; start += 1) {
    const name = labels.slice(start).join(".");
    const zones = await get(token, `/zones?name=${name}`, zonesSchema);
    if (zones.some((zone) => zone.account.id === accountId)) {
      return name;
    }
  }
  return undefined;
}

/** The Worker that already answers on `domain`, if any. */
export async function workerOnDomain(
  token: string,
  accountId: string,
  domain: string,
): Promise<string | undefined> {
  const path = `/accounts/${accountId}/workers/domains?hostname=${domain}`;
  const domains = await get(token, path, domainsSchema);
  return domains.find((entry) => entry.hostname === domain)?.service;
}
