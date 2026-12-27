import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, mkdtempSync, realpathSync } from "node:fs";
import { rm } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, expect, it } from "vitest";

const scripts = fileURLToPath(new URL("../../scripts", import.meta.url));
const folders: string[] = [];
afterEach(async () => {
  // Windows keeps the folder until the program in it has closed.
  for (const folder of folders.splice(0))
    await rm(folder, { recursive: true, force: true, maxRetries: 20 });
});

it("waits for a starter that is still closing down", async () => {
  const made = mkdtempSync(join(tmpdir(), "start-local-"));
  folders.push(made);
  const folder = realpathSync(made);
  cpSync(scripts, join(folder, "scripts"), { recursive: true });
  const hash = createHash("sha256").update(folder).digest("hex").slice(0, 12);
  const temp = join(tmpdir(), "ce-" + (process.getuid?.() ?? ""));
  if (process.platform !== "win32")
    mkdirSync(temp, { recursive: true, mode: 0o700 });
  const endpoint =
    process.platform === "win32"
      ? "\\\\.\\pipe\\coengineers-" + hash
      : join(temp, hash + ".sock");
  // It holds the name but no longer answers, as a starter does for a moment after it stops.
  const closing = createServer((socket) => {
    socket.on("error", () => {});
    socket.end();
  });
  await new Promise<void>((resolve) => closing.listen(endpoint, resolve));
  setTimeout(() => closing.close(), 1500);

  // With no database made yet, stopping needs nothing but the name.
  const next = spawn(
    process.execPath,
    [join(folder, "scripts", "start-local.mjs"), "--stop"],
    { cwd: folder, windowsHide: true },
  );
  let output = "";
  next.stdout.on("data", (data) => (output += data));
  next.stderr.on("data", (data) => (output += data));
  const code = await new Promise((resolve) => next.once("close", resolve));
  expect(output).toContain("Stopped. Your local data is saved.");
  expect(code).toBe(0);
}, 30_000);
