import {
  existsSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
} from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cliFixture, fake } from "./course-cli-fixture";

let fixture: ReturnType<typeof cliFixture>;

beforeEach(() => {
  fixture = cliFixture();
});
afterEach(() => fixture.clean());

const output = ({ stdout, stderr }: { stdout: string; stderr: string }) =>
  stdout + stderr;
const accountChecks = [
  "wrangler --version",
  "wrangler whoami --json",
  "supabase --version",
  "pnpm --version",
  "GET api.supabase.com/v1/organizations",
];
const liveChecks = [...accountChecks, "GET api.stripe.com/v1/account"];
const missingLiveKey =
  "Missing: Your live Stripe key is not in the key file yet.";
const missingLiveCharges =
  "Missing: Stripe has not turned on live payments for your account yet.";
const saveLiveKey = () =>
  fixture.write(".prod.vars", "STRIPE_SECRET_KEY=" + fake.liveKey + "\n");

function passes(result: ReturnType<typeof fixture.hosted>) {
  expect(result.status, output(result)).toBe(0);
  for (const secret of [
    fake.token,
    fake.testKey,
    fake.liveKey,
    fake.database,
    fake.webhook,
    fake.supabaseSecret,
    fake.publishable,
  ])
    expect(output(result)).not.toContain(secret);
}

describe("hosted app commands", () => {
  it.each([
    ["create", "staging"],
    ["database", "production"],
    ["deploy", "staging"],
    ["members", "staging"],
    ["back", "production"],
    ["domain", "production", "--domain", "example.test"],
  ])(
    "previews %s for %s until the founder says yes",
    (step, target, ...args) => {
      const before = fixture.read("hosted.json");
      const result = fixture.hosted(step, target, ...args);
      passes(result);
      expect(result.stdout).toContain("with --yes");
      expect(fixture.calls()).toEqual([]);
      expect(fixture.read("hosted.json")).toBe(before);
      expect(existsSync(fixture.file(".local/supabase-token"))).toBe(true);
      expect(existsSync(fixture.file(".prod.vars"))).toBe(false);
    },
  );

  it("runs local sign-in and file steps without yes and accepts the old flag", () => {
    passes(fixture.hosted("login", "staging"));
    passes(fixture.hosted("login", "production", "--yes"));
    passes(fixture.hosted("key-file", "staging", "--name", "supabase-token"));
    expect(fixture.read(".local/supabase-token")).toBe(fake.token);
    passes(fixture.hosted("key-file", "production", "--name", "stripe"));
    passes(
      fixture.hosted("key-file", "production", "--name", "stripe", "--yes"),
    );
    expect(fixture.read(".prod.vars")).toBe("STRIPE_SECRET_KEY=\n");
    expect(statSync(fixture.file(".prod.vars")).mode & 0o777).toBe(0o600);
    passes(fixture.hosted("forget", "production"));
    passes(fixture.hosted("forget", "production", "--yes"));
    expect(existsSync(fixture.file(".prod.vars"))).toBe(false);
    expect(existsSync(fixture.file(".local/supabase-token"))).toBe(false);
    expect(fixture.calls()).toEqual([
      "wrangler login",
      "wrangler login",
      "open -e .local/supabase-token",
      "open -e .prod.vars",
      "open -e .prod.vars",
    ]);
  });

  it.each([["login"], ["key-file", "--name", "supabase-token"], ["forget"]])(
    "requires a target for %s",
    (...args) => {
      const result = fixture.run("deploy-hosted", args);
      expect(result.status).toBe(1);
      expect(fixture.calls()).toEqual([]);
    },
  );

  it("checks tools and sign-ins without exposing their output", () => {
    const settings = fixture.settings();
    settings.workersDevSubdomain = "test";
    fixture.write("hosted.json", JSON.stringify(settings));
    const result = fixture.hosted("check", "staging");
    passes(result);
    expect(result.stdout.trim().split("\n").at(-1)).toBe("Ready for staging.");
    expect(fixture.calls()).toEqual(accountChecks);
  });

  it("uses the pinned Supabase fallback when there is no installed CLI", () => {
    fixture.setup("staging");
    rmSync(fixture.file("bin/supabase"));
    passes(fixture.hosted("check", "staging"));
    passes(fixture.hosted("database", "staging", "--yes"));
    expect(fixture.calls()).toContain("npx --yes supabase@2.72.7 --version");
    expect(fixture.calls()).toContainEqual(
      expect.stringMatching(/^npx --yes supabase@2\.72\.7 db push /),
    );
  });

  it("checks live charges with a read-only request and retains the key", () => {
    fixture.setup("production");
    saveLiveKey();
    const result = fixture.hosted("check", "production");
    passes(result);
    expect(result.stdout.trim()).toBe("Ready for production.");
    expect(fixture.calls()).toEqual(liveChecks);
    expect(fixture.read(".prod.vars")).toContain(fake.liveKey);
  });

  it("does not require Stripe when the app has no payments file", () => {
    fixture.setup("production");
    rmSync(fixture.file("payments.json"));
    passes(fixture.hosted("check", "production"));
    expect(fixture.calls()).toEqual(accountChecks);
  });

  it.each([
    ["no key file", {}, false, missingLiveKey],
    ["charges disabled", { chargesEnabled: false }, true, missingLiveCharges],
    [
      "account request rejected",
      { stripeAccountFails: true },
      true,
      missingLiveCharges,
    ],
  ])(
    "blocks every live change that needs preflight with %s",
    (_name, state, hasKey, message) => {
      fixture.setup("production");
      fixture.state(state);
      if (hasKey) saveLiveKey();
      const before = fixture.read("hosted.json");
      for (const step of ["check", "create", "database", "deploy"]) {
        const result = fixture.hosted(
          step,
          "production",
          ...(step === "check" ? [] : ["--yes"]),
        );
        expect(result.status).toBe(1);
        expect(result.stdout.trim()).toBe(message);
        expect(result.stderr).toBe("");
      }
      const checks = hasKey ? liveChecks : accountChecks;
      expect(fixture.calls()).toEqual([
        ...checks,
        ...checks,
        ...checks,
        ...checks,
      ]);
      expect(fixture.read("hosted.json")).toBe(before);
    },
  );

  it("blocks live changes when another preflight check fails", () => {
    fixture.setup("production");
    saveLiveKey();
    rmSync(fixture.file(".local/supabase-token"));
    const check = fixture.hosted("check", "production");
    const result = fixture.hosted("deploy", "production", "--yes");
    expect(check.status).toBe(1);
    expect(result.status).toBe(1);
    expect(result.stdout).toBe(check.stdout);
    expect(result.stdout).toContain("Missing: your Supabase access token.");
    expect(fixture.calls()).not.toContain("pnpm build");
  });

  it("gives the exact Cloudflare instruction when the free address name is missing", () => {
    const result = fixture.hosted("check", "staging");
    expect(result.status).toBe(1);
    expect(result.stdout.trim()).toBe(
      "Missing: In Cloudflare, open Workers & Pages and choose a name for your free address. Then tell Claude Code the name.",
    );
  });

  it("asks the founder to choose between several Supabase organisations only until one is saved", () => {
    const settings = fixture.settings();
    settings.workersDevSubdomain = "test";
    fixture.write("hosted.json", JSON.stringify(settings));
    fixture.state({ organisations: [{ slug: "first" }, { slug: "second" }] });
    const result = fixture.hosted("check", "staging");
    expect(result.status).toBe(1);
    expect(result.stdout.trim()).toBe(
      "Missing: In Supabase, choose the organisation that should own your app. Then tell Claude Code its short name.",
    );
    settings.supabaseOrganisation = "second";
    fixture.write("hosted.json", JSON.stringify(settings));
    passes(fixture.hosted("check", "staging"));
  });

  it("creates a separate project, waits for it, then sets email sign-in", () => {
    const settings = fixture.settings();
    settings.staging.address = "https://test-staging.example.test";
    settings.production.supabaseProjectRef = fake.productionRef;
    fixture.write("hosted.json", JSON.stringify(settings));
    fixture.state({ region: "eu-central-1" });
    passes(
      fixture.hosted("create", "staging", "--region", "eu-central-1", "--yes"),
    );
    const saved = fixture.settings().staging;
    expect(saved).toMatchObject({
      supabaseProjectRef: fake.stagingRef,
      region: "eu-central-1",
    });
    expect(fixture.read("wrangler.jsonc")).toContain(
      '"name": "' + saved.workerName + '"',
    );
    expect(fixture.calls()).toEqual([
      "GET api.supabase.com/v1/organizations",
      "POST api.supabase.com/v1/projects",
      "GET api.supabase.com/v1/projects/" + fake.stagingRef,
      "GET api.supabase.com/v1/projects/" + fake.stagingRef + "/config/auth",
      "PATCH api.supabase.com/v1/projects/" + fake.stagingRef + "/config/auth",
    ]);
    const privatePath = fixture.file(".local/hosted-staging.json");
    expect(statSync(privatePath).mode & 0o777).toBe(0o600);
    const password = JSON.parse(
      readFileSync(privatePath, "utf8"),
    ).databasePassword;
    expect(password.length).toBeGreaterThan(30);
    expect(fixture.read("hosted.json")).not.toContain(password);
    expect(fixture.hosted("create", "staging", "--yes").status).toBe(1);
  });

  it("takes both private backups before pushing live migrations", () => {
    fixture.setup("production");
    saveLiveKey();
    passes(fixture.hosted("database", "production", "--yes"));
    expect(
      fixture
        .calls()
        .slice(liveChecks.length)
        .map((line) => line.split(" ").slice(0, 3).join(" ")),
    ).toEqual([
      "supabase --version",
      "supabase link --project-ref",
      "supabase db dump",
      "supabase db dump",
      "supabase db push",
    ]);
    const backups = fixture.file(".local/backups");
    const [backup] = readdirSync(backups);
    expect(readdirSync(backups + "/" + backup)).toEqual([
      "data.sql",
      "schema.sql",
    ]);
    for (const file of ["data.sql", "schema.sql"])
      expect(statSync(backups + "/" + backup + "/" + file).mode & 0o777).toBe(
        0o600,
      );
  });

  it("stops a live migration when the backup fails", () => {
    fixture.setup("production");
    saveLiveKey();
    fixture.state({ failBackup: true });
    const failed = fixture.hosted("database", "production", "--yes");
    expect(output(failed)).toContain("No database changes were sent.");
    expect(fixture.calls().join("\n")).not.toContain("db push");
  });

  it("uses staging without a backup and makes both test members only once", () => {
    fixture.setup("staging");
    passes(fixture.hosted("database", "staging", "--yes"));
    expect(fixture.calls().join("\n")).not.toContain("db dump");
    passes(fixture.hosted("members", "staging", "--yes"));
    passes(fixture.hosted("members", "staging", "--yes"));
    expect(
      fixture.calls().filter((line) => line.endsWith("/auth/v1/admin/users")),
    ).toHaveLength(2);
    const membersFile = fixture.file(".local/hosted-staging-members.json");
    const members = JSON.parse(readFileSync(membersFile, "utf8"));
    expect(members.a.email).toMatch(/^member-a-[0-9a-f]{12}@example\.test$/);
    expect(members.b.email).toMatch(/^member-b-[0-9a-f]{12}@example\.test$/);
    expect(members.a.password).not.toBe(members.b.password);
    expect(statSync(membersFile).mode & 0o777).toBe(0o600);
  });

  it("builds, records the previous version, deploys secrets, checks and records the new version", () => {
    fixture.setup("staging");
    fixture.setup("production");
    fixture.state({ live: fake.first, expectServiceKey: true });
    fixture.write(
      "apps/api/src/index.ts",
      "export const keyName = 'SUPABASE_SECRET_KEY';",
    );
    fixture.write(".prod.vars", "STRIPE_SECRET_KEY=" + fake.liveKey + "\n");
    const result = fixture.hosted("deploy", "production", "--yes");
    passes(result);
    expect(result.stdout.trim().split("\n").at(-1)).toBe(
      "Your live app is running: https://test-production.example.test",
    );
    expect(existsSync(fixture.file(".prod.vars"))).toBe(false);
    expect(
      fixture
        .settings()
        .production.versions.map(({ id }: { id: string }) => id),
    ).toEqual([fake.first, fake.third]);
    expect(fixture.calls()).toEqual([
      ...liveChecks,
      "pnpm --version",
      "pnpm build",
      "wrangler deployments status --env production --name test-production --json",
      "GET api.supabase.com/v1/projects/" + fake.productionRef + "/api-keys",
      "GET api.stripe.com/v1/prices",
      expect.stringMatching(/^GET api\.stripe\.com\/v1\/products\/app_/),
      "POST api.stripe.com/v1/products",
      "POST api.stripe.com/v1/prices",
      "POST api.stripe.com/v1/webhook_endpoints",
      "wrangler deploy --env production --name test-production --keep-vars",
      "wrangler secret bulk --env production --name test-production",
      "GET test-production.example.test/api/health",
      "GET test-production.example.test/api/ready",
      "wrangler deployments status --env production --name test-production --json",
    ]);
  });

  it("gives the Cloudflare subdomain instruction on a first deploy without one", () => {
    fixture.setup("staging");
    fixture.state({ noSubdomain: true });
    const result = fixture.hosted("deploy", "staging", "--yes");
    expect(result.status).toBe(1);
    expect(result.stderr.trim()).toBe(
      "In Cloudflare, open Workers & Pages and register your workers.dev subdomain, then try again.",
    );
  });

  it("refuses test and live keys on the wrong copy before making changes", () => {
    fixture.setup("staging");
    fixture.setup("production");
    fixture.write(".dev.vars", "STRIPE_SECRET_KEY=" + fake.liveKey);
    fixture.write(".prod.vars", "STRIPE_SECRET_KEY=" + fake.testKey);
    expect(output(fixture.hosted("deploy", "staging", "--yes"))).toContain(
      "Use a Stripe test secret key",
    );
    expect(output(fixture.hosted("deploy", "production", "--yes"))).toContain(
      missingLiveKey,
    );
    expect(fixture.calls()).toEqual(accountChecks);
  });

  it.each([
    [
      "shared",
      { supabaseProjectRef: fake.stagingRef },
      "separate Supabase projects",
    ],
    [
      "HTTP",
      { address: "http://test-production.example.test" },
      "hosted HTTPS address",
    ],
    [
      "database URL",
      { supabaseUrl: "postgresql://127.0.0.1:58322/postgres" },
      "local database cannot be used",
    ],
    [
      "loopback HTTPS",
      { address: "https://127.0.0.1" },
      "hosted HTTPS address",
    ],
  ])(
    "refuses a %s setting without contacting a provider",
    (_name, overrides, message) => {
      fixture.setup("staging");
      fixture.setup("production", overrides);
      const result = fixture.hosted("deploy", "production", "--yes");
      expect(result.status).toBe(1);
      expect(output(result)).toContain(message);
      expect(fixture.calls()).toEqual([]);
    },
  );

  it("does not print an echoed key on a provider failure", () => {
    fixture.setup("staging");
    fixture.state({ live: fake.first, fetchFails: true });
    const result = fixture.hosted("deploy", "staging", "--yes");
    expect(result.status).toBe(1);
    expect(output(result)).not.toContain(fake.token);
    expect(output(result)).not.toContain(fake.liveKey);
  });

  it.each(["staging", "production"] as const)(
    "puts the previous %s version back and records it as current",
    (target) => {
      fixture.setup(target, {
        versions: [
          { id: fake.first, date: "2026-12-01", note: "First" },
          { id: fake.second, date: "2026-12-02", note: "Second" },
          { id: fake.third, date: "2026-12-03", note: "Third" },
        ],
      });
      fixture.state({ live: fake.third });
      const result = fixture.hosted("back", target, "--yes");
      passes(result);
      expect(result.stdout.trim().split("\n").at(-1)).toBe(
        "Put back version " +
          fake.second +
          " from 2026-12-02. Your " +
          (target === "production" ? "live" : target) +
          " app is running: https://test-" +
          target +
          ".example.test",
      );
      expect(fixture.settings()[target].versions.at(-1).id).toBe(fake.second);
      expect(fixture.calls()).toContain(
        "wrangler rollback " +
          fake.second +
          " --env " +
          target +
          " --name test-" +
          target +
          " --yes --message Restore previous version",
      );
    },
  );

  it("attaches a live custom domain and points email and Stripe back to it", () => {
    fixture.setup("production", { stripeWebhookEndpointId: "we_FAKE" });
    fixture.state({
      live: fake.first,
      authAddress: "https://custom.example.test",
    });
    fixture.write(".prod.vars", "STRIPE_SECRET_KEY=" + fake.liveKey);
    passes(
      fixture.hosted(
        "domain",
        "production",
        "--domain",
        "custom.example.test",
        "--yes",
      ),
    );
    expect(fixture.settings().production).toMatchObject({
      domain: "custom.example.test",
      address: "https://custom.example.test",
    });
    expect(fixture.read("wrangler.jsonc")).toContain('"custom_domain": true');
    expect(fixture.calls()).toContain(
      "wrangler triggers deploy --env production --name test-production",
    );
    expect(fixture.calls()).toContain(
      "POST api.stripe.com/v1/webhook_endpoints/we_FAKE",
    );
    expect(existsSync(fixture.file(".prod.vars"))).toBe(false);
  });
});

describe("course checks with an app stub", () => {
  it("checks staging member separation with their own sign-ins and removes the test file", () => {
    fixture.setup("staging");
    fixture.state({ memberCheck: true });
    fixture.write(
      ".local/hosted-staging-members.json",
      JSON.stringify({
        a: {
          email: "member-a-001122334455@example.test",
          password: "FAKE_MEMBER_A_PASSWORD",
        },
        b: {
          email: "member-b-001122334466@example.test",
          password: "FAKE_MEMBER_B_PASSWORD",
        },
      }),
    );
    const result = fixture.run("member-check", ["--target", "staging"]);
    passes(result);
    expect(result.stdout.trim()).toBe("Members kept apart: passed.");
    expect(
      fixture.calls().filter((line) => line.endsWith("/auth/v1/token")),
    ).toHaveLength(2);
    expect(
      fixture.calls().filter((line) => line.startsWith("PUT ")),
    ).toHaveLength(1);
    expect(
      fixture.calls().filter((line) => line.startsWith("DELETE ")),
    ).toHaveLength(1);
    fixture.state({ memberCheck: true, leak: true });
    const leaked = fixture.run("member-check", ["--target", "staging"]);
    expect(leaked.status).toBe(1);
    expect(leaked.stdout.trim()).toBe(
      "Members kept apart: not passed. The app returned a profile for the wrong member.",
    );
    expect(leaked.stdout).not.toContain(fake.first);
  });

  it("asks the staging home and readiness pages for 30 answers", () => {
    fixture.setup("staging");
    const result = fixture.run("performance", ["--target", "staging"]);
    passes(result);
    expect(result.stdout.trim()).toMatch(
      /^Staging speed check passed: the slowest answer took \d+ ms\.$/,
    );
    const calls = fixture.calls();
    expect(calls).toHaveLength(30);
    expect(calls.filter((line) => line.endsWith("/api/ready"))).toHaveLength(
      15,
    );
  });
});
