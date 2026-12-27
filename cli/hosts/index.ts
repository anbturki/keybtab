import type { Host } from "@/lib/settings/choices";
import { cloudflare } from "./cloudflare";
import { docker } from "./docker";
import { folder } from "./folder";
import type { HostAdapter } from "./port";

export const HOST_ADAPTERS: Readonly<Record<Host, HostAdapter>> = {
  folder,
  cloudflare,
  docker,
};
