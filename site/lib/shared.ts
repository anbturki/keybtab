import { createGetUrl } from "fumadocs-core/source";

export const appName = "Keybtab";
export const appDescription =
  "Open source touch typing lessons for the Arabic keyboard. Run them on your computer or set up your own copy.";
export const docsRoute = "/docs";
export const docsImageRoute = "/og/docs";
export const LIVE_COPY = "https://typing.aliturki.com";

export const gitConfig = {
  user: "anbturki",
  repo: "keybtab",
  branch: "main",
};
export const repositoryUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, "image.png"];

  return { segments, url: getImageUrl(segments, page.locale) };
}
