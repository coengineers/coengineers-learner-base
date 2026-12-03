import { existsSync, statSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cliFixture, fake } from "./course-cli-fixture";

let fixture: ReturnType<typeof cliFixture>;

beforeEach(() => {
  fixture = cliFixture();
});
afterEach(() => fixture.clean());

describe("local Stripe commands", () => {
  it("refuses live keys and saves a test key from input in a private file", () => {
    const refused = fixture.stripe("save-key", fake.liveKey);
    expect(refused.status).toBe(1);
    expect(refused.stderr.trim()).toBe(
      "That is a live key. Nothing was saved.",
    );
    expect(existsSync(fixture.file(".dev.vars"))).toBe(false);
    fixture.write(".dev.vars", 'SUPABASE_PUBLISHABLE_KEY="FAKE_PUBLIC"\n');
    const saved = fixture.stripe("save-key", fake.testKey + "\n");
    expect(saved.status).toBe(0);
    expect(saved.stdout.trim()).toBe(
      "Saved your Stripe test key in this app's local settings.",
    );
    expect(fixture.read(".dev.vars")).toContain("SUPABASE_PUBLISHABLE_KEY");
    expect(fixture.read(".dev.vars")).toContain(fake.testKey);
    expect(statSync(fixture.file(".dev.vars")).mode & 0o777).toBe(0o600);
  });

  it("looks up the price before making it and reuses it on a second run", () => {
    fixture.stripe("save-key", fake.testKey);
    for (let i = 0; i < 2; i++) {
      const result = fixture.stripe("setup");
      expect(result.status, result.stderr).toBe(0);
      expect(result.stdout.trim()).toBe(
        "Your price is ready in Stripe test mode: £8.00 a month.",
      );
    }
    expect(fixture.calls()).toEqual([
      "GET api.stripe.com/v1/prices",
      expect.stringMatching(/^GET api\.stripe\.com\/v1\/products\/app_/),
      "POST api.stripe.com/v1/products",
      "POST api.stripe.com/v1/prices",
      "GET api.stripe.com/v1/prices",
    ]);
    expect(fixture.read(".dev.vars")).toContain('STRIPE_PRICE_ID="price_FAKE"');
  });

  it("gets the signing secret and forwards events without printing the tool output", () => {
    fixture.stripe("save-key", fake.testKey);
    const result = fixture.stripe("listen");
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim()).toBe(
      "Forwarding Stripe test events to your app.",
    );
    expect(result.stderr).toBe("");
    expect(fixture.calls()).toEqual([
      "stripe --version",
      "stripe listen --print-secret",
      "stripe listen --forward-to http://127.0.0.1:8787/api/stripe/webhook",
    ]);
    expect(fixture.read(".dev.vars")).toContain(fake.webhook);
  });

  it("checks the saved settings and tool without calling Stripe", () => {
    fixture.write(
      ".dev.vars",
      "STRIPE_SECRET_KEY=" + fake.testKey + "\nSTRIPE_PRICE_ID=price_FAKE\n",
    );
    const before = fixture.read(".dev.vars");
    const result = fixture.stripe("check");
    expect(result.status).toBe(0);
    expect(fixture.calls()).toEqual(["stripe --version"]);
    expect(fixture.read(".dev.vars")).toBe(before);
  });

  it("keeps a failed Stripe request from echoing a credential", () => {
    fixture.stripe("save-key", fake.testKey);
    fixture.state({ fetchFails: true });
    const failed = fixture.stripe("setup");
    expect(failed.status).toBe(1);
    expect(failed.stderr).toContain("Stripe could not finish this step.");
    expect(failed.stderr + failed.stdout).not.toContain(fake.liveKey);
  });
});
