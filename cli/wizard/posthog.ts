import { UserError } from "../errors";

const TIMEOUT_MS = 15_000;
const REFUSED = 401;

/** Asks for feature flags, which needs a real key and records nothing. */
export async function checkPosthogKey(
  address: string,
  key: string,
): Promise<void> {
  let response: Response;
  try {
    response = await fetch(`${address}/flags/?v=2`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: key, distinct_id: "keybtab-setup" }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new UserError(`Could not reach ${address}.`);
  }
  if (response.status === REFUSED) {
    throw new UserError("PostHog does not know this key.");
  }
  if (!response.ok) {
    throw new UserError(
      `${address} answered with status ${response.status}, so the key was not checked.`,
    );
  }
}
