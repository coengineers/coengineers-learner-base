import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";
import { openChromium } from "./chromium.mjs";
import { stagingAddress } from "./hosted-settings.mjs";

let passed = 0;
let total = 0;
let skipped = 0;

function reportSuite(suite) {
  for (const spec of suite.specs) {
    const title = spec.title.replace(/\s+/g, " ");
    for (const test of spec.tests) {
      total++;
      if (test.status === "skipped") {
        skipped++;
        console.log("Skipped: " + title);
      } else if (
        test.status === "expected" &&
        test.results[0]?.status === "passed"
      ) {
        passed++;
        console.log("Passed: " + title);
      } else {
        process.exitCode = 1;
        console.log("Not passed: " + title);
      }
    }
  }
  for (const child of suite.suites ?? []) reportSuite(child);
}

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
  const browser = await openChromium("run the journey tests");
  await browser.close();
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
      "--pass-with-no-tests",
    ],
    {
      env: { ...process.env, APP_TARGET: values.target, APP_JOURNEYS: "1" },
      encoding: "utf8",
      maxBuffer: 32 * 1024 * 1024,
      timeout: 600_000,
    },
  );
  const { suites, errors } = JSON.parse(result.stdout);
  for (const suite of suites) reportSuite(suite);
  if (result.status !== 0 || errors.length) process.exitCode = 1;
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
console.log(
  "Journeys: " + passed + " of " + total + " passed, " + skipped + " skipped.",
);
