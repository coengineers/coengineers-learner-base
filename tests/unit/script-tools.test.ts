import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it, onTestFinished, vi } from "vitest";
// @ts-expect-error The scripts are JavaScript tools.
import { startInBackground } from "../../scripts/background.mjs";
// @ts-expect-error The scripts are JavaScript tools.
import { migrationCopyFilter } from "../../scripts/hosted-supabase.mjs";
import { portProblem } from "../../scripts/local-tools.mjs";
// @ts-expect-error The scripts are JavaScript tools.
import { editorCommand } from "../../scripts/open-editor.mjs";

it("chooses the text editor and waits only for the Mac and Linux openers", () => {
  const file = ".local/stripe-test-key";
  const windowsFile = "C:\\Users\\sam\\my-app\\.local\\stripe-test-key";
  expect(editorCommand(file, "darwin")).toEqual({
    command: "open",
    args: ["-e", file],
    wait: true,
  });
  expect(editorCommand(windowsFile, "win32")).toEqual({
    command: "notepad.exe",
    args: [windowsFile],
    wait: false,
  });
  expect(editorCommand(file, "linux")).toEqual({
    command: "xdg-open",
    args: [file],
    wait: true,
  });
});

it("tells a port Windows is keeping from one another program is using", () => {
  const kept = portProblem(58322, "EACCES", "win32");
  expect(kept).toContain("Windows is keeping port 58322");
  expect(kept).toContain("Restart your computer, then run this again.");
  expect(kept).not.toContain("in use by another program");
  const busy =
    "Port 4310 is in use by another program. Close it, or run node scripts/start-local.mjs --stop in the other app's folder.";
  for (const platform of ["darwin", "linux", "win32"] as const)
    expect(portProblem(4310, "EADDRINUSE", platform)).toBe(busy);
});

it.each(["darwin", "win32"])(
  "detaches Node and truncates the log on %s",
  (platform) => {
    const cwd = mkdtempSync(join(tmpdir(), "background-"));
    onTestFinished(() => rmSync(cwd, { recursive: true, force: true }));
    const log = ".local/stripe.log";
    mkdirSync(join(cwd, ".local"));
    writeFileSync(join(cwd, log), "old progress");
    const unref = vi.fn();
    const spawn = vi.fn(
      (
        _command: string,
        _args: string[],
        _options: { stdio: [string, number, number] },
      ) => ({ pid: 123, unref }),
    );
    const script = "scripts/stripe-local.mjs";
    const pid = startInBackground({
      script,
      args: ["listen"],
      log,
      cwd,
      spawn,
      platform,
    });
    const fd = spawn.mock.calls[0][2].stdio[1];
    expect(fd).toEqual(expect.any(Number));
    expect(spawn).toHaveBeenCalledWith(process.execPath, [script, "listen"], {
      cwd,
      detached: true,
      stdio: ["ignore", fd, fd],
      windowsHide: true,
    });
    expect(unref).toHaveBeenCalledOnce();
    expect(pid).toBe(123);
    expect(readFileSync(join(cwd, log), "utf8")).toBe("");
  },
);

it("writes to the log after the parent exits", async () => {
  const cwd = mkdtempSync(join(tmpdir(), "background-"));
  // Windows keeps the folder until the program in it has closed.
  onTestFinished(() =>
    rm(cwd, {
      recursive: true,
      force: true,
      maxRetries: 20,
      retryDelay: 100,
    }),
  );
  const helper = new URL("../../scripts/background.mjs", import.meta.url);
  writeFileSync(
    join(cwd, "child.mjs"),
    'setTimeout(() => console.log("ready"), 300);',
  );
  writeFileSync(
    join(cwd, "parent.mjs"),
    `
    import { startInBackground } from ${JSON.stringify(helper.href)};
    startInBackground({ script: "child.mjs", args: [], cwd: process.cwd(), log: ".local/start.log" });
  `,
  );
  const parent = spawnSync(process.execPath, ["parent.mjs"], {
    cwd,
    encoding: "utf8",
    timeout: 3000,
  });
  expect(parent.status, parent.stderr).toBe(0);
  const log = () => readFileSync(join(cwd, ".local/start.log"), "utf8");
  expect(log()).toBe("");
  await expect.poll(log, { timeout: 3000 }).toContain("ready");
});

it.each(["/", "\\"])(
  "copies only the Supabase config and top-level migrations with %s paths",
  (separator) => {
    const copies = (path: string) =>
      migrationCopyFilter(path.replaceAll("/", separator), separator);
    expect(copies("supabase/migrations/20260101000000_x.sql")).toBe(true);
    expect(copies("supabase/config.toml")).toBe(true);
    expect(copies("supabase/seed.sql")).toBe(false);
    expect(copies("supabase/.temp/project-ref")).toBe(false);
    expect(copies("supabase/migrations/sub/x.sql")).toBe(false);
  },
);
