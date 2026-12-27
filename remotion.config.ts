import { resolve } from "node:path";
import { Config } from "@remotion/cli/config";
import { enableTailwind } from "@remotion/tailwind-v4";

Config.setEntryPoint("src/video/index.ts");
Config.setVideoImageFormat("jpeg");
Config.overrideBundlerConfig((current) => {
  const withTailwind = enableTailwind(current);
  return {
    ...withTailwind,
    resolve: {
      ...withTailwind.resolve,
      alias: {
        ...(withTailwind.resolve?.alias ?? {}),
        "@": resolve(process.cwd(), "src"),
      },
    },
  };
});
