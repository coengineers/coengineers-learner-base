import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";

const windows = process.platform === "win32";

export function commandOutput([file, ...args], ...more) {
  try {
    return execFileSync(file, [...args, ...more], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 120_000,
      windowsHide: true,
    }).trim();
  } catch {
    return null;
  }
}

function npx(pkg) {
  // Start npm through Node on Windows so it can run without a shell shim.
  return windows
    ? [
        process.execPath,
        join(dirname(process.execPath), "node_modules/npm/bin/npx-cli.js"),
        "--yes",
        pkg,
      ]
    : ["npx", "--yes", pkg];
}

export function pnpmCommand(announce = console.log) {
  const version = "10.33.2";
  const installed = [windows ? "pnpm.exe" : "pnpm"];
  if (commandOutput(installed, "--version") === version) return installed;

  announce(
    "Getting pnpm " + version + " for this app. This may take a minute.",
  );
  const bootstrap = npx("pnpm@" + version);
  if (commandOutput(bootstrap, "--version") === version) return bootstrap;
  throw Error(
    "This app needs pnpm 10.33.2. Check your internet connection and run npx --yes pnpm@10.33.2 --version, then try again.",
  );
}

export function supabaseCommand(announce = console.log) {
  const version = "2.72.7";
  const installed = [windows ? "supabase.exe" : "supabase"];
  // Version 3 stops at settings this version needs, so another major version will not do.
  const major = version.split(".")[0] + ".";
  if (commandOutput(installed, "--version")?.startsWith(major))
    return installed;

  announce("Getting the Supabase CLI for this app. This may take a minute.");
  const bootstrap = npx("supabase@" + version);
  if (commandOutput(bootstrap, "--version")) return bootstrap;
  throw Error(
    "This app needs the Supabase CLI. Follow the install steps at https://supabase.com/docs/guides/local-development/cli/getting-started, then try again.",
  );
}

export function portProblem(port, code, platform = process.platform) {
  // Windows sets ports aside for itself, often for Hyper-V. Nothing is using them, and a restart usually frees them.
  if (platform === "win32" && code === "EACCES")
    return (
      "Windows is keeping port " +
      port +
      " for itself, so your app cannot use it. There is no program to close. Restart your computer, then run this again."
    );
  return (
    "Port " +
    port +
    " is in use by another program. Close it, or run node scripts/start-local.mjs --stop in the other app's folder."
  );
}
