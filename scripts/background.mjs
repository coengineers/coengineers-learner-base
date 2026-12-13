import childProcess from "node:child_process";
import { closeSync, fchmodSync, mkdirSync, openSync } from "node:fs";
import { dirname, resolve } from "node:path";

export function startInBackground({
  script,
  args = [],
  log,
  cwd,
  spawn = childProcess.spawn,
  platform = process.platform,
}) {
  const file = resolve(cwd, log);
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  const fd = openSync(file, "w", 0o600);
  try {
    // An existing log keeps its old permissions when truncated.
    if (platform !== "win32") fchmodSync(fd, 0o600);
    const child = spawn(process.execPath, [script, ...args], {
      cwd,
      detached: true,
      stdio: ["ignore", fd, fd],
      windowsHide: true,
    });
    if (child.pid === undefined) {
      // Node reports a failed launch on the next tick. Keep its details private.
      child.once("error", () => {});
      throw Error(
        "Could not start in the background. Try again without --background.",
      );
    }
    child.unref();
    return child.pid;
  } finally {
    closeSync(fd);
  }
}
