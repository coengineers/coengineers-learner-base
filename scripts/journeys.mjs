import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";
import { stagingAddress } from "./hosted-settings.mjs";

let passed = 0;
let total = 0;
try {
  const { values } = parseArgs({
    options: { target: { type: "string", default: "local" } },
  });
  if (!["local", "staging"].includes(values.target))
    throw Error("Choose local or staging.");
  const address =
    values.target === "staging" ? stagingAddress() : "http://127.0.0.1:4310";
  const ready = await fetch(address + "/api/ready", {
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  if (!ready?.ok)
    throw Error(
      "Open your app and check it is ready before running the journeys.",
    );
  const result = spawnSync(
    process.execPath,
    [
      "node_modules/@playwright/test/cli.js",
      "test",
      "tests/e2e/journeys/.*\\.spec\\.ts$",
      "--project",
      "desktop",
      "--reporter",
      "json",
    ],
    {
      env: { ...process.env, APP_TARGET: values.target, APP_JOURNEYS: "1" },
      encoding: "utf8",
      maxBuffer: 32 * 1024 * 1024,
      timeout: 600_000,
    },
  );
  const { stats } = JSON.parse(result.stdout);
  passed = stats.expected + stats.flaky;
  total = passed + stats.unexpected + stats.skipped;
  if (result.status !== 0 || !total || passed !== total) process.exitCode = 1;
  if (!total)
    console.log("Add journey tests in tests/e2e/journeys and try again.");
} catch (error) {
  console.log(
    error instanceof SyntaxError
      ? "Could not read the journey results. Check that the browser and journey tests are ready."
      : error.code === "ERR_PARSE_ARGS_UNKNOWN_OPTION"
        ? "Use --target staging to check the staging copy."
        : error.message,
  );
  process.exitCode = 1;
}
console.log("Journeys: " + passed + " of " + total + " passed.");
