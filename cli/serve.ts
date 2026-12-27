import { readFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import { join } from "node:path";
import sirv from "sirv";
import { UserError } from "./errors";

const LOCAL = "127.0.0.1";
const PORTS = { first: 3570, last: 3579 } as const;
const PNG_WITHOUT_ENDING: ReadonlySet<string> = new Set([
  "/opengraph-image",
  "/apple-icon",
]);

function listen(server: Server, port: number): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const onError = (error: NodeJS.ErrnoException) => {
      server.off("listening", onListening);
      if (error.code === "EADDRINUSE") {
        resolve(false);
      } else {
        reject(error);
      }
    };
    const onListening = () => {
      server.off("error", onError);
      resolve(true);
    };
    server.once("error", onError);
    server.once("listening", onListening);
    server.listen(port, LOCAL);
  });
}

function candidatePorts(chosen: number | undefined): number[] {
  if (chosen !== undefined) {
    return [chosen];
  }
  const count = PORTS.last - PORTS.first + 1;
  return Array.from({ length: count }, (_, index) => PORTS.first + index);
}

async function openPort(server: Server, chosen: number | undefined) {
  const candidates = candidatePorts(chosen);
  for (const port of candidates) {
    if (await listen(server, port)) {
      return port;
    }
  }
  throw new UserError(
    `Port ${candidates.join(", ")} is in use. Choose another one with --port.`,
  );
}

export interface RunningSite {
  address: string;
  close: () => Promise<void>;
}

/** Serves a finished site to this computer only. */
export async function serveSite(
  site: string,
  chosenPort: number | undefined,
): Promise<RunningSite> {
  const files = sirv(site, {
    extensions: ["html"],
    etag: true,
    setHeaders: (response, pathname) => {
      response.setHeader("Cache-Control", "no-cache");
      if (PNG_WITHOUT_ENDING.has(pathname)) {
        response.setHeader("Content-Type", "image/png");
      }
    },
  });
  const notFound = await readFile(join(site, "404.html"));
  let hosts: readonly string[] = [];
  const server = createServer((request, response) => {
    if (!hosts.includes(request.headers.host ?? "")) {
      response.writeHead(421).end();
      return;
    }
    files(request, response, () => {
      response.writeHead(404, { "Content-Type": "text/html;charset=utf-8" });
      response.end(notFound);
    });
  });
  const port = await openPort(server, chosenPort);
  hosts = [`${LOCAL}:${port}`, `localhost:${port}`];
  return {
    address: `http://${LOCAL}:${port}`,
    close: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}
