import type { Settings } from "@/lib/settings/schema";
import { WRITTEN_BY } from "../files";
import { SITE_DIR } from "../paths";
import { run } from "../run";
import type { HostAdapter } from "./port";

const IMAGE = "nginxinc/nginx-unprivileged:1.31-alpine";
const INNER_PORT = 8080;

const DOCKERFILE = `# ${WRITTEN_BY}.
FROM ${IMAGE}
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY ${SITE_DIR} /usr/share/nginx/html
`;

const NGINX = `# ${WRITTEN_BY}.
server {
  listen ${INNER_PORT};
  charset utf-8;
  root /usr/share/nginx/html;
  absolute_redirect off;
  error_page 404 /404.html;

  location / {
    try_files $uri $uri.html $uri/index.html =404;
  }
  location ~ ^/(opengraph-image|apple-icon)$ {
    types { }
    default_type image/png;
  }
  location = /manifest.webmanifest {
    types { }
    default_type application/manifest+json;
  }
  location = /settings.js {
    add_header Cache-Control "no-cache";
  }
  location = /_headers {
    return 404;
  }
  location /_next/static/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
  }
}
`;

function localAddress({ hosting }: Settings): string {
  return `127.0.0.1:${hosting.dockerPort}`;
}

function compose(settings: Settings): string {
  return `# ${WRITTEN_BY}.
services:
  site:
    build: .
    restart: unless-stopped
    read_only: true
    tmpfs: [/tmp]
    ports: ["${localAddress(settings)}:${INNER_PORT}"]
`;
}

export const docker: HostAdapter = {
  label: "Docker",
  hint: "a small web server in a container on your machine",
  files: (settings) => ({
    Dockerfile: DOCKERFILE,
    "nginx.conf": NGINX,
    "compose.yaml": compose(settings),
    ".dockerignore": `# ${WRITTEN_BY}.\n*\n!nginx.conf\n!${SITE_DIR}\n`,
  }),
  plan: async ({ settings }) => ({
    steps: [
      `Build an image from ${IMAGE}`,
      `Start one container, open only to this machine on ${localAddress(settings)}`,
    ],
    question: "Build and start it now?",
  }),
  publish: async ({ folder }, dryRun) => {
    const action = dryRun ? ["config", "--quiet"] : ["up", "--build", "-d"];
    await run("docker", ["compose", ...action], { cwd: folder });
  },
  liveAt: (settings) => `http://${localAddress(settings)}`,
  nextStep: ({ settings }) =>
    `Open http://${localAddress(settings)}. To reach it from outside, point your web server or tunnel at that address.`,
};
