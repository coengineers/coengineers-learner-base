import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const fake = {
  token: "sbp_" + "FAKE_TOKEN",
  database: "FAKE_DATABASE_PASSWORD",
  testKey: "sk_test_" + "FAKE_TEST_KEY",
  liveKey: "sk_live_" + "FAKE_LIVE_KEY",
  resendKey: "re_" + "FAKE_SENDING_KEY",
  publishable: "sb_publishable_" + "FAKE_PUBLIC_KEY",
  supabaseSecret: "sb_secret_" + "FAKE_SERVER_KEY",
  webhook: "whsec_" + "FAKE_SIGNING_KEY",
  stagingRef: "a".repeat(20),
  productionRef: "b".repeat(20),
  first: "11111111-1111-4111-8111-111111111111",
  second: "22222222-2222-4222-8222-222222222222",
  third: "33333333-3333-4333-8333-333333333333",
};

export const windows = process.platform === "win32";
// The reason a test gives when it skips on Windows. It runs everywhere else.
export const needsShellTools =
  "Its stand-in tools are #!/bin/sh scripts, which Windows cannot run.";
// Windows has no owner-only files: Node reports this mode there for any file it can write.
export const privateFileMode = windows ? 0o666 : 0o600;

const root = fileURLToPath(new URL("../../", import.meta.url));

export function cliFixture() {
  mkdirSync(join(root, ".local"), { recursive: true, mode: 0o700 });
  const dir = mkdtempSync(join(root, ".local/course-cli-"));
  const file = (name: string) => join(dir, name);
  const write = (name: string, value: string) =>
    writeFileSync(file(name), value);
  const read = (name: string) => readFileSync(file(name), "utf8");
  for (const folder of ["bin", ".local", "supabase/migrations", "apps/api/src"])
    mkdirSync(file(folder), { recursive: true });
  // The founder's own price and hosted settings change these files from Week 17 on,
  // so the fixture keeps its own copies and the tests never depend on them.
  for (const name of ["wrangler.jsonc", "supabase/config.toml"])
    write(name, readFileSync(join(root, name), "utf8"));
  write(
    "payments.json",
    JSON.stringify({
      name: "Membership",
      amount: 800,
      currency: "gbp",
      interval: "month",
    }),
  );
  const target = () => ({
    workerName: null,
    address: null,
    domain: null,
    supabaseProjectRef: null,
    region: "eu-west-2",
    stripeWebhookEndpointId: null,
    versions: [],
  });
  write(
    "hosted.json",
    JSON.stringify({
      workersDevSubdomain: null,
      staging: target(),
      production: target(),
    }),
  );
  write("apps/api/src/index.ts", "export {};");
  write("supabase/migrations/20260101000000_example.sql", "select 1;");
  write(".local/supabase-token", fake.token);
  write(".local/calls", "");
  write(".local/state.json", JSON.stringify({}));
  write(".local/fake.json", JSON.stringify(fake));
  write("tool.cjs", toolSource);
  for (const tool of [
    "wrangler",
    "supabase",
    "stripe",
    "pnpm",
    "open",
    "xdg-open",
    "npx",
  ]) {
    writeFileSync(
      file("bin/" + tool),
      '#!/bin/sh\nexec "$COURSE_TEST_NODE" "$COURSE_TEST_TOOL" ' +
        tool +
        ' "$@"\n',
      { mode: 0o700 },
    );
  }
  // The scripts start Wrangler through Node when it is here, so this stand-in works on Windows.
  if (windows) {
    mkdirSync(file("node_modules/wrangler/bin"), { recursive: true });
    write(
      "node_modules/wrangler/bin/wrangler.js",
      'process.argv.splice(2, 0, "wrangler"); require("../../../tool.cjs");',
    );
  }
  write("fetch.cjs", fetchSource);
  const fakePlaywright = file("node_modules/@playwright/test");
  mkdirSync(fakePlaywright, { recursive: true });
  write("node_modules/@playwright/test/cli.js", playwrightCliSource);
  write("playwright-browser.cjs", playwrightBrowserSource);
  write(
    "playwright-hook.cjs",
    `const {registerHooks} = require("node:module");
    const {pathToFileURL} = require("node:url");
    registerHooks({ resolve(specifier, context, next) {
      if (specifier === "@playwright/test")
        return { url: pathToFileURL(require.resolve("./playwright-browser.cjs")).href, shortCircuit: true };
      return next(specifier, context);
    }});`,
  );
  const settings = () => JSON.parse(read("hosted.json"));
  const setup = (
    target: "staging" | "production",
    overrides: Record<string, unknown> = {},
  ) => {
    const data = settings();
    data.workersDevSubdomain ??= "test";
    const ref = target === "staging" ? fake.stagingRef : fake.productionRef;
    data[target] = {
      ...data[target],
      workerName: "test-" + target,
      address: "https://test-" + target + ".example.test",
      supabaseProjectRef: ref,
      ...overrides,
    };
    write("hosted.json", JSON.stringify(data));
    write(
      ".local/hosted-" + target + ".json",
      JSON.stringify({ ref, databasePassword: fake.database }),
    );
  };
  const run = (script: string, args: string[], input?: string) =>
    spawnSync(
      process.execPath,
      [
        "--require",
        file("fetch.cjs"),
        ...(script === "journeys"
          ? ["--require", file("playwright-hook.cjs")]
          : []),
        join(root, "scripts", script + ".mjs"),
        ...args,
      ],
      {
        cwd: dir,
        input,
        encoding: "utf8",
        timeout: 15_000,
        env: {
          ...process.env,
          RESEND_API_KEY: undefined,
          PATH: file("bin"),
          COURSE_TEST_NODE: process.execPath,
          COURSE_TEST_TOOL: file("tool.cjs"),
        },
      },
    );
  const hosted = (step: string, target: string, ...args: string[]) =>
    run("deploy-hosted", [step, "--target", target, ...args]);
  const stripe = (step: string, input?: string) =>
    run("stripe-local", [step], input);
  const state = (overrides: Record<string, unknown>) =>
    write(".local/state.json", JSON.stringify(overrides));
  const calls = () => read(".local/calls").trim().split("\n").filter(Boolean);
  return {
    dir,
    file,
    write,
    read,
    run,
    hosted,
    stripe,
    settings,
    setup,
    state,
    calls,
    clean: () => rmSync(dir, { recursive: true, force: true }),
  };
}

const toolSource = String.raw`
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
let name = process.argv[2];
let args = process.argv.slice(3);
const fake = JSON.parse(fs.readFileSync(".local/fake.json", "utf8"));
const statePath = ".local/state.json";
const state = JSON.parse(fs.readFileSync(statePath, "utf8"));
const save = () => fs.writeFileSync(statePath, JSON.stringify(state));
const option = (flag) => args[args.indexOf(flag) + 1];
fs.appendFileSync(".local/calls", name + " " + args.join(" ") + "\n");
console.error(fake.token, fake.testKey, fake.liveKey, fake.webhook, fake.database);
if (name === "npx") {
  assert.deepEqual(args.slice(0, 2), ["--yes", "supabase@2.72.7"]);
  name = "supabase";
  args = args.slice(2);
  state.supabaseVersion = "2.72.7";
}
const [a, b] = args;
if (name === "pnpm" && a === "--version") {
  console.log("10.33.2");
  process.exit(0);
}
if (name === "pnpm" && a === "exec") {
  assert.deepEqual(args, ["exec", "playwright", "install", "chromium"]);
  if (state.installFails) process.exit(1);
  state.chromiumMissing = false;
  save();
}
if (name === "supabase" && a === "--version") {
  console.log(state.supabaseVersion ?? "2.72.7");
  process.exit(0);
}
if (name === "supabase") {
  assert.equal(process.env.SUPABASE_ACCESS_TOKEN, fake.token);
  assert.equal(process.env.SUPABASE_DB_PASSWORD, fake.database);
  assert.ok(!args.includes(fake.token) && !args.includes(fake.database));
  const workdir = option("--workdir");
  assert.ok(workdir.startsWith(".local/hosted-"));
  const file = path.join(workdir, "supabase/.temp/project-ref");
  if (a === "link") {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, option("--project-ref"));
  } else {
    assert.ok(args.includes("--linked") && !args.includes("--local"));
    assert.equal(fs.readFileSync(file, "utf8").length, 20);
  }
  if (b === "dump") {
    if (state.failBackup) process.exit(1);
    const backup = option("--file");
    assert.equal(fs.statSync(backup).mode & 0o777, 0o600);
    fs.appendFileSync(backup, "Example backup");
  }
}
if (name === "wrangler") {
  if (a === "deployments") {
    if (!state.live) {
      console.error("Worker not found [code: 10007]");
      process.exit(1);
    }
    console.log(JSON.stringify({ created_on: "2026-12-03T08:00:00Z",
      versions: [{ version_id: state.live, percentage: 100 }], echo: fake.token }));
    process.exit(0);
  }
  if (a === "deploy") {
    if (state.noSubdomain) {
      console.error("You need to register a workers.dev subdomain before publishing to workers.dev");
      process.exit(1);
    }
    state.live = fake.second;
    state.wentBack = false;
    save();
  }
  if (a === "secret") {
    if (state.wentBack) {
      console.error("Secret edit failed. The latest version of your Worker isn't currently deployed.");
      process.exit(1);
    }
    // As the real one does: given a name and an environment, it adds the environment to the name.
    const worker = option("--name") + (args.includes("--env") ? "-" + option("--env") : "");
    assert.match(worker, /^test-(staging|production)$/);
    const staging = worker === "test-staging";
    const settings = JSON.parse(fs.readFileSync(0, "utf8"));
    assert.ok(settings.APP_ORIGIN.startsWith("https://"));
    if (settings.SUPABASE_URL) {
      const expected = staging ? fake.stagingRef : fake.productionRef;
      assert.equal(settings.SUPABASE_URL, "https://" + expected + ".supabase.co");
      assert.equal(settings.SUPABASE_PUBLISHABLE_KEY, fake.publishable);
      assert.equal(settings.SUPABASE_SECRET_KEY, state.expectServiceKey ? fake.supabaseSecret : undefined);
      if (settings.STRIPE_SECRET_KEY) {
        assert.equal(settings.STRIPE_SECRET_KEY, staging ? fake.testKey : fake.liveKey);
        assert.equal(settings.STRIPE_WEBHOOK_SECRET, fake.webhook);
      }
    }
    console.log(JSON.stringify(settings));
    state.live = fake.third;
    save();
  }
  if (a === "rollback") {
    assert.ok(args.includes("--yes"));
    state.live = b;
    state.wentBack = true;
    save();
  }
}
if (name === "stripe" && a === "listen") {
  assert.equal(process.env.STRIPE_API_KEY, fake.testKey);
  assert.ok(!args.includes(fake.testKey));
  if (args.includes("--print-secret")) console.log(fake.webhook);
  else {
    if (state.listenExitCode !== undefined) process.exit(state.listenExitCode);
    process.stderr.write("Ready! You are using Stripe API Version [test]. ");
    setImmediate(() => console.error("Your webhook signing secret is " + fake.webhook));
  }
}
console.log(fake.token, fake.testKey, fake.liveKey, fake.database);
`;

const fetchSource = String.raw`
const assert = require("node:assert/strict");
const fs = require("node:fs");
const fake = JSON.parse(fs.readFileSync(".local/fake.json", "utf8"));
const statePath = ".local/state.json";
global.fetch = async (input, init = {}) => {
  const url = new URL(input instanceof Request ? input.url : input);
  const method = init.method || "GET";
  const state = JSON.parse(fs.readFileSync(statePath, "utf8"));
  const save = () => fs.writeFileSync(statePath, JSON.stringify(state));
  const body = init.body instanceof URLSearchParams ? Object.fromEntries(init.body) :
    typeof init.body === "string" && init.body.startsWith("{") ? JSON.parse(init.body) : {};
  const reply = (data, status = 200) => Response.json(data, { status });
  fs.appendFileSync(".local/calls", method + " " + url.hostname + url.pathname + "\n");
  if (state.fetchFails) throw Error(fake.token + fake.liveKey);
  if (url.hostname === "api.resend.com") {
    assert.equal(url.href, "https://api.resend.com/emails");
    assert.equal(method, "POST");
    assert.equal(init.headers.Authorization, "Bearer " + fake.resendKey);
    assert.equal(init.headers["Content-Type"], "application/json");
    assert.equal(init.redirect, "error");
    assert.ok(init.signal instanceof AbortSignal);
    if (state.resendUnverified)
      return reply({ name: "validation_error", message: "Domain not verified " + fake.resendKey }, 403);
    if (state.resendBadKey) return reply({ message: fake.resendKey }, 401);
    state.testEmail = body;
    save();
    return reply({ id: "test-email" });
  }
  if (url.hostname === "api.supabase.com") {
    assert.equal(init.headers.Authorization, "Bearer " + fake.token);
    if (url.pathname === "/v1/organizations") return reply(state.organisations || [{ slug: "test-organisation" }]);
    if (url.pathname === "/v1/projects") {
      if (method === "POST") {
        assert.equal(body.organization_slug, "test-organisation");
        assert.ok(body.db_pass.length > 30);
        assert.equal(body.region, state.region || "eu-west-2");
        return reply({ id: state.newRef || fake.stagingRef });
      }
      return reply([]);
    }
    if (url.pathname.endsWith("/config/auth")) {
      if (method === "PATCH" && state.testEmail) {
        state.emailSettings = body;
        save();
        return reply({});
      }
      if (method === "PATCH") {
        const expected = state.authAddress || "https://test-staging.example.test";
        assert.equal(body.site_url, expected);
        assert.ok(body.uri_allow_list.split(",").includes(expected + "/account"));
        assert.equal(body.password_min_length, 12);
        assert.equal(body.mailer_autoconfirm, false);
        assert.equal(body.disable_signup, state.authAddress ? undefined : false);
      }
      return reply({ uri_allow_list: "https://another.example.test/account" });
    }
    if (url.pathname.endsWith("/api-keys")) return reply([
      { type: "publishable", api_key: fake.publishable },
      { type: "secret", api_key: fake.supabaseSecret },
    ]);
    if (/^\/v1\/projects\/\w+$/.test(url.pathname)) return reply({ status: "ACTIVE_HEALTHY" });
  }
  if (url.hostname === "api.stripe.com") {
    assert.ok(["Bearer " + fake.liveKey, "Bearer " + fake.testKey].includes(init.headers.Authorization));
    assert.equal(init.redirect, "error");
    if (url.pathname === "/v1/account") {
      assert.equal(method, "GET");
      assert.equal(init.headers.Authorization, "Bearer " + fake.liveKey);
      return state.stripeAccountFails
        ? reply({ error: fake.liveKey }, 401)
        : reply({ charges_enabled: state.chargesEnabled ?? true });
    }
    if (url.pathname === "/v1/prices" && method === "GET") {
      assert.ok(url.searchParams.get("lookup_keys[]"));
      return reply({ data: state.price ? [state.price] : [] });
    }
    if (url.pathname.startsWith("/v1/products/")) return reply({}, 404);
    if (url.pathname === "/v1/products") {
      assert.equal(body.name, "Membership");
      return reply({ id: body.id });
    }
    if (url.pathname === "/v1/prices" && method === "POST") {
      assert.equal(body.unit_amount, "800");
      assert.equal(body.currency, "gbp");
      assert.equal(body["recurring[interval]"], "month");
      state.price = { id: "price_FAKE", unit_amount: Number(body.unit_amount),
        currency: body.currency, recurring: { interval: body["recurring[interval]"] } };
      save();
      return reply(state.price);
    }
    if (url.pathname.startsWith("/v1/webhook_endpoints")) {
      assert.ok(body.url.endsWith("/api/stripe/webhook"));
      if (url.pathname === "/v1/webhook_endpoints") {
        assert.equal(body["enabled_events[4]"], "charge.refunded");
        return reply({ id: "we_FAKE", secret: fake.webhook });
      }
      return reply({ id: "we_FAKE" });
    }
  }
  if (url.hostname === fake.stagingRef + ".supabase.co") {
    const members = state.members || [];
    if (url.pathname === "/auth/v1/admin/users") {
      assert.equal(init.headers.apikey, fake.supabaseSecret);
      assert.equal(body.email_confirm, true);
      assert.match(body.email, /^member-[ab]-[0-9a-f]{12}@example\.test$/);
      state.members = [...members, body.email];
      save();
      return reply({});
    }
    if (url.pathname === "/auth/v1/token") {
      const headers = new Headers(init.headers);
      assert.equal(headers.get("apikey"), fake.publishable);
      if (state.memberCheck) {
        const id = body.email.startsWith("member-a-") ? fake.first : fake.second;
        return reply({
          access_token: id, refresh_token: "FAKE_REFRESH", expires_in: 3600,
          token_type: "bearer", user: { id, email: body.email },
        });
      }
      return reply({}, members.includes(body.email) ? 200 : 400);
    }
  }
  if (url.hostname.endsWith(".example.test")) {
    if (url.pathname === "/api/config") return reply({ url: "https://" + fake.stagingRef + ".supabase.co", publishableKey: fake.publishable });
    const bearer = new Headers(init.headers).get("authorization");
    if (url.pathname === "/api/trpc/profile") {
      if (!bearer) return reply({}, 401);
      const id = state.leak ? fake.first : bearer.slice(7);
      return reply({ result: { data: { id, displayName: "Test member" } } });
    }
    if (url.pathname === "/api/files" || url.pathname.startsWith("/api/files/")) {
      if (!bearer) return reply({}, 401);
      if (url.pathname === "/api/files") return reply([]);
      if (method === "PUT") {
        assert.equal(init.body, "Test file for the member check.");
        return reply({}, 201);
      }
      return reply({}, bearer.endsWith(fake.first) ? 200 : 404);
    }
    if (state.notReady === url.origin) {
      // The real step waits three seconds between tries.
      const wait = globalThis.setTimeout;
      globalThis.setTimeout = (run, ms, ...rest) => wait(run, ms === 3000 ? 1 : ms, ...rest);
      return reply({ status: "starting" }, 503);
    }
    if (["/", "/api/health", "/api/ready"].includes(url.pathname)) return reply({ status: "ok" });
  }
  throw Error("Unexpected fake request");
};
`;

const playwrightBrowserSource = String.raw`
const fs = require("node:fs");
exports.chromium = {
  async launch() {
    fs.appendFileSync(".local/calls", "chromium launch\n");
    const state = JSON.parse(fs.readFileSync(".local/state.json", "utf8"));
    if (state.chromiumMissing) throw Error("Executable doesn't exist");
    return { async close() {} };
  },
};
`;

const playwrightCliSource = String.raw`
const assert = require("node:assert/strict");
const fs = require("node:fs");
const state = JSON.parse(fs.readFileSync(".local/state.json", "utf8"));
assert.deepEqual(process.argv.slice(2), [
  "test", "tests/e2e/journeys/.*\\.spec\\.ts$", "--project", "desktop",
  "--reporter", "json", "--pass-with-no-tests",
]);
assert.equal(process.env.APP_JOURNEYS, "1");
assert.equal(process.env.APP_TARGET, "staging");
assert.equal(state.chromiumMissing ?? false, false);
fs.appendFileSync(".local/calls", "playwright test\n");
const specs = state.journeyTests.map(([title, status, ...results]) => ({
  title, tests: [{ status, results: results.map(status => ({ status })) }],
}));
console.log(JSON.stringify({ suites: [{ specs }], errors: [] }));
process.exitCode = state.journeyExitCode ?? 0;
`;
