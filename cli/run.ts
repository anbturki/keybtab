import { spawn } from "node:child_process";
import { UserError } from "./errors";

export async function run(
  command: string,
  args: readonly string[],
  options: { cwd: string; env?: Record<string, string> },
): Promise<void> {
  const code = await new Promise<number | null>((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: { ...process.env, ...options.env },
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    child.once("error", (error: NodeJS.ErrnoException) => {
      const isMissing = error.code === "ENOENT";
      reject(isMissing ? new UserError(`${command} is not installed.`) : error);
    });
    child.once("close", resolve);
  });
  if (code !== 0) {
    throw new UserError(`${command} stopped with code ${code}.`);
  }
}
