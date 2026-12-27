import { join } from "node:path";
import { fileURLToPath } from "node:url";

const PACKAGE_FILES = fileURLToPath(new URL(".", import.meta.url));

export const APP_DIR = join(PACKAGE_FILES, "app");
export const FONTS_DIR = join(PACKAGE_FILES, "fonts");

export const LICENCE_FILES = [
  join(PACKAGE_FILES, "THIRD_PARTY.txt"),
  join(FONTS_DIR, "OFL.txt"),
] as const;

export const SETTINGS_FILE = "keybtab.json";
export const SECRETS_FILE = ".env";
export const SITE_DIR = "site";
/** Inside a site folder, says that a build made it and may delete it. */
export const BUILD_MARK = ".keybtab";
export const OWN_FILES_DIR = "files";
