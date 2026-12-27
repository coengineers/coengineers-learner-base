import { afterEach, beforeEach, expect, it } from "vitest";
import { cliFixture, needsShellTools, windows } from "./course-cli-fixture";

let fixture: ReturnType<typeof cliFixture>;

beforeEach(() => {
  fixture = cliFixture();
  fixture.setup("staging");
});
afterEach(() => fixture.clean());

const journeys = () => fixture.run("journeys", ["--target", "staging"]);

it("installs missing Chromium and reports passed and skipped tests", ({
  skip,
}) => {
  skip(windows, needsShellTools);
  fixture.state({
    chromiumMissing: true,
    journeyTests: [
      ["Open account", "expected", "passed"],
      ["Buy membership", "skipped"],
    ],
  });
  const result = journeys();
  expect(result.status, result.stdout + result.stderr).toBe(0);
  expect(result.stdout.trim().split("\n")).toEqual([
    "Installing Chromium so this app can run the journey tests.",
    "Passed: Open account",
    "Skipped: Buy membership",
    "Journeys: 1 of 2 passed, 1 skipped.",
  ]);
  expect(fixture.calls()).toEqual([
    "GET test-staging.example.test/api/ready",
    "chromium launch",
    "pnpm --version",
    "pnpm exec playwright install chromium",
    "chromium launch",
    "playwright test",
  ]);
});

it.each([
  ["flaky", 0, "failed", "passed"],
  ["unexpected", 1, "failed"],
])("reports %s tests as not passed", (status, journeyExitCode, ...results) => {
  fixture.state({
    journeyExitCode,
    journeyTests: [["Save account", status, ...results]],
  });
  const result = journeys();
  expect(result.status).toBe(1);
  expect(result.stdout.trim().split("\n")).toEqual([
    "Not passed: Save account",
    "Journeys: 0 of 1 passed, 0 skipped.",
  ]);
});

it("reports a browser install failure before running any journey", ({
  skip,
}) => {
  skip(windows, needsShellTools);
  fixture.state({ chromiumMissing: true, installFails: true });
  const result = journeys();
  expect(result.status).toBe(1);
  expect(result.stdout).toContain("Chromium could not be installed.");
  expect(fixture.calls()).not.toContain("playwright test");
});
