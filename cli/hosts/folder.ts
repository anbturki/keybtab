import type { HostAdapter } from "./port";

export const folder: HostAdapter = {
  label: "A folder of files",
  hint: "upload it to any static host",
  files: () => ({}),
  plan: async () => undefined,
  publish: async () => undefined,
  liveAt: ({ address }) => address ?? "the address of your host",
  nextStep: ({ site }) =>
    `Upload everything inside ${site} to your host. It must answer /lesson/home-row-01 with lesson/home-row-01.html.`,
};
