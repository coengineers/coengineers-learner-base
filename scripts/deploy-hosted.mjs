import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename } from "node:path";
import { parseArgs } from "node:util";
import { hostedSettings, httpsAddress } from "./hosted-settings.mjs";
import { pnpmCommand, supabaseCommand } from "./local-tools.mjs";
import {
  localFolder,
  privateVars,
  readOptional,
  saveJson,
} from "./private-settings.mjs";
import {
  StepError,
  checkAddress,
  deployWorker,
  liveVersion,
  requireTool,
  tool,
  uploadWorkerSettings,
  workerSource,
  workerVersion,
  wrangler,
} from "./hosted-cloudflare.mjs";
import {
  changeDatabase,
  createProject,
  hostedAuth,
  prepareStagingMembers,
  projectKeys,
  supabaseOrganisation,
  supabaseRef,
} from "./hosted-supabase.mjs";
import {
  readPayment,
  stripeEvents,
  stripeId,
  stripePrice,
  stripeRequest,
} from "./stripe-settings.mjs";

const tokenFile = ".local/supabase-token";
const liveKeyFile = ".prod.vars";
const descriptions = {
  check: "Check the tools, your sign-ins and this copy's settings.",
  "key-file": "Open a private file for you to paste your key into.",
  login:
    "Open Cloudflare: tick your account, press Review permissions, then allow it on the next screen.",
  plan: "Show what the database and app steps will change.",
  create: "Make a separate Supabase database and set up email sign-in.",
  database: "Apply this app's database changes to this copy.",
  deploy: "Build the app, record the way back and put this version online.",
  members: "Make two test members in staging so you can check member privacy.",
  back: "Put back the previous app version and check the address.",
  domain:
    "Move the live app to your own address and update sign-in and payments.",
  forget:
    "Remove the saved Supabase token and any live Stripe key file left here.",
};
const needsYes = ["create", "database", "deploy", "members", "back", "domain"];
const productionPreflightSteps = ["create", "database", "deploy"];
const freeAddressHelp =
  "In Cloudflare, open Workers & Pages and choose a name for your free address. Then tell Claude Code the name.";

function options() {
  let parsed;
  try {
    parsed = parseArgs({
      allowPositionals: true,
      options: {
        target: { type: "string" },
        yes: { type: "boolean" },
        "dry-run": { type: "boolean" },
        name: { type: "string" },
        region: { type: "string" },
        domain: { type: "string" },
      },
    });
  } catch {
    throw new StepError(
      "Use node scripts/deploy-hosted.mjs with a step and --target staging or --target production.",
    );
  }
  const {
    positionals: [step, extra],
    values,
  } = parsed;
  const { target, name, region, domain } = values;
  if (
    !Object.hasOwn(descriptions, step) ||
    extra ||
    !["staging", "production"].includes(target)
  )
    throw new StepError(
      "Choose a hosted step and use --target staging or --target production.",
    );
  if (step === "members" && target !== "staging")
    throw new StepError("Test members are for staging only.");
  if (step === "domain" && target !== "production")
    throw new StepError("A custom domain is for the live app only.");
  if (
    step === "key-file" &&
    name !== "supabase-token" &&
    !(target === "production" && name === "stripe")
  )
    throw new StepError(
      "Use --name supabase-token, or use --target production --name stripe for the live Stripe key.",
    );
  if (
    (name && step !== "key-file") ||
    (region && step !== "create") ||
    (domain && step !== "domain")
  )
    throw new StepError(
      "Use --name with key-file, --region with create or --domain with domain.",
    );
  if (region && !/^[a-z]{2}(?:-[a-z]+)+-[1-9]$/.test(region))
    throw new StepError("Use a Supabase region such as eu-west-2 for London.");
  if (step === "domain" && (!domain || !/^[a-z0-9.-]+$/.test(domain)))
    throw new StepError(
      "Use --domain with a domain name such as example.co.uk.",
    );
  return { ...values, step };
}

const dnsLabel = (label) =>
  typeof label === "string" &&
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label);
const domainAddress = (domain) => {
  try {
    return httpsAddress("https://" + domain);
  } catch {
    throw new StepError("Use a domain name such as example.co.uk.");
  }
};

function describe(step, args) {
  if (step === "database" && args.target === "production")
    return "Back up the live database, then apply this app's database changes to it.";
  if (step === "key-file")
    return args.name === "stripe"
      ? "Open .prod.vars for your live Stripe key."
      : "Open .local/supabase-token for your Supabase access token.";
  if (step === "create")
    return (
      descriptions.create +
      " The region is " +
      (args.region ?? args.entry?.region ?? "eu-west-2") +
      "."
    );
  if (step === "domain")
    return (
      "Move the live app to " +
      domainAddress(args.domain) +
      " and update sign-in and payments."
    );
  return descriptions[step];
}

function preview(args) {
  const { step, target, name, domain } = args;
  const wranglerEnv = " --env " + target + " --name <worker-name>";
  const database = " --linked --workdir <separate-folder> --yes";
  const config = "/v1/projects/<project-ref>/config/auth";
  const stripe = [
    "Stripe: GET /v1/prices by lookup key. If needed, find or make the product and price.",
    "Stripe: POST /v1/webhook_endpoints to make or update the app's webhook.",
  ];
  const checks = [
    "GET <app-address>/api/health",
    "GET <app-address>/api/ready",
  ];
  const status = "wrangler deployments status" + wranglerEnv + " --json";
  const bulk =
    "wrangler secret bulk" + wranglerEnv + " with [hidden] on standard input";
  const actions = {
    check: [
      "wrangler --version",
      "supabase --version",
      "pnpm --version",
      "wrangler whoami --json",
      "Supabase: GET /v1/organizations with [hidden]",
      "Read the entry in hosted.json.",
      ...(target === "production" && existsSync("payments.json")
        ? ["Stripe: GET /v1/account with [hidden] to check live payments."]
        : []),
    ],
    "key-file": [
      name === "stripe"
        ? "Make .prod.vars with an empty Stripe key and run open -e .prod.vars"
        : "Make .local/supabase-token and run open -e .local/supabase-token",
    ],
    login: ["wrangler login"],
    plan: ["Show the create, database and deploy steps."],
    create: [
      "Set this copy's Worker name in wrangler.jsonc.",
      "Supabase: GET /v1/organizations with [hidden]",
      "Supabase: POST /v1/projects with a generated password [hidden]",
      "Wait for GET /v1/projects/<project-ref> to report that the database is ready.",
      "Supabase: GET and PATCH " + config + " with [hidden]",
      "Save the database password [hidden] privately and record the project in hosted.json.",
    ],
    database: [
      "supabase link --project-ref <project-ref> --workdir <separate-folder> --yes with [hidden] in its environment",
      ...(target === "production"
        ? [
            "supabase db dump" + database + " --file <private-schema-backup>",
            "supabase db dump" +
              database +
              " --file <private-data-backup> --data-only --use-copy --schema public,auth,storage",
          ]
        : []),
      "supabase db push" + database + " with [hidden] in its environment",
    ],
    deploy: [
      "Set this copy's Worker name in wrangler.jsonc.",
      "pnpm build",
      status,
      "Record the current version in hosted.json.",
      "Supabase: GET /v1/projects/<project-ref>/api-keys with [hidden]",
      "If the app uses Stripe, read the " +
        (target === "production" ? "live" : "test") +
        " key [hidden].",
      ...stripe,
      "wrangler deploy" + wranglerEnv + " --keep-vars",
      bulk,
      ...(target === "production"
        ? ["Remove .prod.vars after saving the Worker settings."]
        : []),
      ...checks,
      status,
      "Record the new version in hosted.json.",
    ],
    members: [
      "Supabase: GET /v1/projects/<project-ref>/api-keys with [hidden]",
      "Supabase: POST /auth/v1/token to check both test sign-ins.",
      "Supabase: POST /auth/v1/admin/users if either test member needs an account.",
      "Save the test sign-ins [hidden] privately.",
    ],
    back: [
      status,
      "wrangler rollback <previous-version>" + wranglerEnv + " --yes",
      status,
      "If the address changed, " + bulk,
      ...checks,
      "Record the restored version in hosted.json.",
    ],
    domain: [
      status,
      "Set the custom domain in wrangler.jsonc.",
      "wrangler triggers deploy" + wranglerEnv,
      bulk,
      "Supabase: GET and PATCH " + config + " with [hidden]",
      "If the app uses Stripe, update the webhook address with the live key [hidden] and remove .prod.vars.",
      ...checks,
      status,
      "Record the new address in hosted.json.",
    ],
    forget: ["Remove .local/supabase-token and .prod.vars if they exist."],
  };
  if (step === "plan") {
    for (const next of ["create", "database", "deploy"])
      console.log(describe(next, args));
    return;
  }
  console.log(describe(step, { ...args, domain }));
  if (args["dry-run"]) {
    const preflight =
      target === "production" && productionPreflightSteps.includes(step)
        ? actions.check
        : [];
    for (const action of [...preflight, ...actions[step]])
      console.log("Would run: " + action);
  } else console.log("Run the same step with --yes if you want to go ahead.");
}

function configuration(target) {
  const settings = hostedSettings();
  const entry = settings[target];
  const other = settings[target === "staging" ? "production" : "staging"];
  if (![entry, other].every((item) => item && Array.isArray(item.versions)))
    throw new StepError("Add both copies to hosted.json before continuing.");
  if (
    entry.supabaseProjectRef &&
    entry.supabaseProjectRef === other.supabaseProjectRef
  )
    throw new StepError(
      "Staging and live must use separate Supabase projects.",
    );
  for (const item of [entry, other]) {
    if (item.supabaseProjectRef && !supabaseRef(item.supabaseProjectRef))
      throw new StepError(
        "Use a hosted Supabase project reference. The local database cannot be used.",
      );
    if (item.address) {
      try {
        httpsAddress(item.address);
      } catch {
        throw new StepError("Use a hosted HTTPS address with no page path.");
      }
    }
    if (item.domain) domainAddress(item.domain);
    if (
      item.supabaseUrl &&
      (!item.supabaseProjectRef ||
        item.supabaseUrl !==
          "https://" + item.supabaseProjectRef + ".supabase.co")
    )
      throw new StepError(
        "Use the matching hosted Supabase project. The local database cannot be used.",
      );
    if (item.workerName && !dnsLabel(item.workerName))
      throw new StepError("Use a Worker name with letters, digits and dashes.");
  }
  if (
    (entry.workerName && entry.workerName === other.workerName) ||
    (entry.address &&
      other.address &&
      httpsAddress(entry.address) === httpsAddress(other.address))
  )
    throw new StepError(
      "Staging and live must use separate Worker names and addresses.",
    );
  return { settings, entry, other };
}

function appName(target) {
  const remote = tool("git", [
    "config",
    "--get",
    "remote.origin.url",
  ]).stdout?.trim();
  const repo = remote?.match(/[:/]([\w.-]+?)(?:\.git)?$/)?.[1];
  const app = (repo ?? basename(process.cwd()))
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return (
    (app || "my-app").slice(0, 62 - target.length).replace(/-+$/g, "") +
    "-" +
    target
  );
}

function resolveWorker({ target, settings, entry, other }) {
  const name = entry.workerName ?? appName(target);
  if (name === other.workerName)
    throw new StepError("Staging and live must use separate Worker names.");
  if (entry.address) {
    if (
      entry.domain &&
      httpsAddress(entry.address) !== domainAddress(entry.domain)
    )
      throw new StepError(
        "The live address in hosted.json must match the custom domain.",
      );
    return { name, address: httpsAddress(entry.address) };
  }
  if (!dnsLabel(settings.workersDevSubdomain))
    throw new StepError(freeAddressHelp);
  return {
    name,
    address:
      "https://" + name + "." + settings.workersDevSubdomain + ".workers.dev",
  };
}

function keyFile(name) {
  const stripe = name === "stripe";
  const file = stripe ? liveKeyFile : tokenFile;
  localFolder();
  try {
    writeFileSync(file, stripe ? "STRIPE_SECRET_KEY=\n" : "", {
      flag: "wx",
      mode: 0o600,
    });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
  chmodSync(file, 0o600);
  console.log(
    stripe
      ? "Paste your live Stripe secret key after STRIPE_SECRET_KEY= in .prod.vars, then save and close it."
      : "Paste your Supabase access token into .local/supabase-token, then save and close it.",
  );
  requireTool(
    tool("open", ["-e", file]),
    "Could not open the editor. Open the file named above in your text editor.",
  );
}

async function missingChecks(args, config) {
  const missing = [];
  if (wrangler(["--version"]).status !== 0)
    missing.push("the Cloudflare tool. Install the app's packages.");
  else if (wrangler(["whoami", "--json"]).status !== 0)
    missing.push("your Cloudflare sign-in. Run the login step.");
  try {
    supabaseCommand(() => {});
  } catch {
    missing.push("the Supabase tool. Follow the local setup instructions.");
  }
  try {
    pnpmCommand(() => {});
  } catch {
    missing.push("pnpm. Follow the local setup instructions.");
  }
  try {
    config ??= configuration(args.target);
    if (!dnsLabel(config.settings.workersDevSubdomain))
      missing.push(freeAddressHelp);
    else resolveWorker({ ...args, ...config });
  } catch {
    missing.push(
      "a valid entry in hosted.json. Check the names and addresses for both copies.",
    );
  }
  if (!readOptional(tokenFile).trim())
    missing.push("your Supabase access token. Open the token file first.");
  else {
    try {
      await supabaseOrganisation(config?.settings.supabaseOrganisation);
    } catch (error) {
      missing.push(
        error instanceof StepError
          ? error.message
          : "a working Supabase access token. Check it in Supabase.",
      );
    }
  }
  if (args.target === "production" && existsSync("payments.json")) {
    let key;
    try {
      key = privateVars(liveKeyFile).STRIPE_SECRET_KEY;
    } catch {
      // An unreadable key file cannot pass preflight.
    }
    if (!stripeId(key, "sk_live_") || key === "sk_live_") {
      missing.push("Your live Stripe key is not in the key file yet.");
    } else {
      const account = await stripeRequest(key)("account").catch(() => null);
      if (account?.charges_enabled !== true)
        missing.push(
          "Stripe has not turned on live payments for your account yet.",
        );
    }
  }
  return missing;
}

function reportMissing(missing) {
  for (const gap of missing) console.log("Missing: " + gap);
  process.exitCode = 1;
}

function readsWorkerSetting(key) {
  return readdirSync("apps/api/src", { recursive: true, withFileTypes: true })
    .filter((file) => file.isFile() && /\.[jt]s$/.test(file.name))
    .some((file) =>
      readFileSync(file.parentPath + "/" + file.name, "utf8").includes(key),
    );
}

function paymentKey(target, entry) {
  const key = privateVars(
    target === "production" ? liveKeyFile : ".dev.vars",
  ).STRIPE_SECRET_KEY;
  if (
    key &&
    !new RegExp(
      "^sk_" + (target === "production" ? "live" : "test") + "_[A-Za-z0-9_]+$",
    ).test(key)
  )
    throw new StepError(
      target === "production"
        ? "Use a live Stripe secret key for the live app."
        : "Use a Stripe test secret key for staging.",
    );
  if (
    !key &&
    (entry.stripeWebhookEndpointId || readsWorkerSetting("STRIPE_SECRET_KEY"))
  )
    throw new StepError(
      target === "production"
        ? "Save the live Stripe key in .prod.vars before continuing."
        : "Save the Stripe test key in .dev.vars before continuing.",
    );
  return key;
}

async function paymentSettings({
  entry,
  name,
  address,
  key,
  privatePath,
  privateState,
}) {
  if (!key) return {};
  const request = stripeRequest(key);
  const price = await stripePrice(request, readPayment(), name);
  const url = address + "/api/stripe/webhook";
  const form = Object.fromEntries(
    stripeEvents.map((event, index) => [
      "enabled_events[" + index + "]",
      event,
    ]),
  );
  const known =
    privateState.stripeWebhookEndpointId ?? entry.stripeWebhookEndpointId;
  if (
    known &&
    (!stripeId(known, "we_") ||
      !stripeId(privateState.stripeWebhookSecret, "whsec_"))
  )
    throw new StepError(
      "This copy is missing its Stripe webhook signing secret. Recover the private settings from the computer that set it up.",
    );
  const webhook = await request(
    known ? "webhook_endpoints/" + known : "webhook_endpoints",
    {
      url,
      ...form,
      ...(!known ? { description: name } : {}),
    },
    {
      idempotencyKey: !known
        ? "webhook-" + name + "-" + new URL(address).hostname
        : undefined,
    },
  );
  const secret = privateState.stripeWebhookSecret ?? webhook.secret;
  if (!stripeId(webhook.id, "we_") || !stripeId(secret, "whsec_"))
    throw new StepError("Stripe did not return the app's webhook settings.");
  privateState.stripeWebhookEndpointId = webhook.id;
  privateState.stripeWebhookSecret = secret;
  saveJson(privatePath, privateState);
  entry.stripeWebhookEndpointId = webhook.id;
  return {
    STRIPE_SECRET_KEY: key,
    STRIPE_PRICE_ID: price,
    STRIPE_WEBHOOK_SECRET: secret,
  };
}

function remember(versions, version, note) {
  if (version && versions.at(-1)?.id !== version.id)
    versions.push({ ...version, note });
}

async function change(args) {
  const { step, target, settings, entry, other } = args;
  const save = () => saveJson("hosted.json", settings, 0o644);
  const privatePath = ".local/hosted-" + target + ".json";
  const privateState = JSON.parse(readOptional(privatePath) || "{}");
  const ref = entry.supabaseProjectRef ?? privateState.ref;
  if (
    ref &&
    (!supabaseRef(ref) ||
      ref === other.supabaseProjectRef ||
      ref ===
        JSON.parse(
          readOptional(
            ".local/hosted-" +
              (target === "staging" ? "production" : "staging") +
              ".json",
          ) || "{}",
        ).ref)
  )
    throw new StepError(
      "Use a separate hosted Supabase project for each copy.",
    );
  if (privateState.databaseUrl || privateState.dbUrl)
    throw new StepError(
      "The hosted commands use a project reference. Remove the database URL from the private hosted settings.",
    );
  if (step === "create") {
    if (entry.supabaseProjectRef)
      throw new StepError("This copy already has its own Supabase project.");
    const { name, address } = resolveWorker(args);
    const region =
      privateState.region ?? args.region ?? entry.region ?? "eu-west-2";
    await workerSource(target, name);
    const created = await createProject({
      name,
      region,
      account: settings.supabaseOrganisation,
      privatePath,
      privateState,
      otherRef: other.supabaseProjectRef,
    });
    await hostedAuth(created, address, { enableSignup: true });
    Object.assign(entry, {
      workerName: name,
      address,
      supabaseProjectRef: created,
      region,
    });
    save();
    console.log(
      "The " + target + " database is ready for the app's database changes.",
    );
    return;
  }
  if (!entry.supabaseProjectRef)
    throw new StepError("Run the create step for this copy first.");
  if (step === "database") {
    changeDatabase(target, ref, privateState);
    console.log("Applied the database changes for " + target + ".");
    return;
  }
  if (step === "members") {
    await prepareStagingMembers(ref);
    console.log("Both staging test members are ready.");
    return;
  }
  const { name, address } = resolveWorker(args);
  const label = target === "production" ? "live" : target;
  if (step === "back") {
    if (!entry.versions.length)
      throw new StepError("There is no earlier saved version for this copy.");
    const current = liveVersion(target, name);
    const currentIndex = entry.versions.findLastIndex(
      ({ id }) => id === current.id,
    );
    const previousIndex =
      currentIndex < 0 ? entry.versions.length - 1 : currentIndex - 1;
    const previous = entry.versions[previousIndex];
    const date = new Date(previous?.date);
    if (!workerVersion(previous?.id) || Number.isNaN(date.valueOf()))
      throw new StepError("There is no earlier saved version for this copy.");
    requireTool(
      wrangler([
        "rollback",
        previous.id,
        "--env",
        target,
        "--name",
        name,
        "--yes",
        "--message",
        "Restore previous version",
      ]),
      "Cloudflare could not put back that version. Check the Worker's deployment history.",
    );
    const restored = liveVersion(target, name);
    if (restored.id !== previous.id)
      throw new StepError(
        "Cloudflare did not report the requested version as live.",
      );
    if (entry.domain)
      uploadWorkerSettings(target, name, { APP_ORIGIN: address });
    await checkAddress(address);
    entry.versions.length = previousIndex + 1;
    if (entry.domain) {
      entry.versions[previousIndex] = {
        ...previous,
        id: liveVersion(target, name).id,
        note: "Restored with the current address",
      };
    }
    save();
    console.log(
      "Put back version " +
        previous.id +
        " from " +
        date.toISOString().slice(0, 10) +
        ". Your " +
        label +
        " app is running: " +
        address,
    );
    return;
  }

  const key = paymentKey(target, entry);
  if (step === "domain") {
    const next = domainAddress(args.domain);
    if (other.address && httpsAddress(other.address) === next)
      throw new StepError("Choose a different address from staging.");
    const current = liveVersion(target, name);
    remember(entry.versions, current, "Before the address change");
    save();
    await workerSource(target, name, args.domain, entry.domain);
    requireTool(
      wrangler(["triggers", "deploy", "--env", target, "--name", name]),
      "Cloudflare could not attach the domain. Check that the domain is on this Cloudflare account.",
    );
    uploadWorkerSettings(target, name, { APP_ORIGIN: next });
    await hostedAuth(ref, next, { previousAddress: address });
    if (entry.stripeWebhookEndpointId) {
      if (!stripeId(entry.stripeWebhookEndpointId, "we_"))
        throw new StepError("Check the Stripe webhook entry in hosted.json.");
      await stripeRequest(key)(
        "webhook_endpoints/" + entry.stripeWebhookEndpointId,
        {
          url: next + "/api/stripe/webhook",
        },
      );
      rmSync(liveKeyFile, { force: true });
    }
    await checkAddress(next);
    Object.assign(entry, { domain: args.domain, address: next });
    remember(entry.versions, liveVersion(target, name), "Custom domain");
    save();
    console.log("Your live app is running: " + next);
    return;
  }

  await workerSource(target, name);
  const [pnpm, ...prefix] = pnpmCommand();
  requireTool(
    tool(pnpm, [...prefix, "build"]),
    "The app did not build. Run the source checks before trying again.",
  );
  const current = liveVersion(target, name, entry.versions.length === 0);
  remember(entry.versions, current, "Before the next update");
  Object.assign(entry, { workerName: name, address });
  save();
  const { publishable, secret } = await projectKeys(
    ref,
    readsWorkerSetting("SUPABASE_SECRET_KEY"),
  );
  const stripe = await paymentSettings({
    entry,
    name,
    address,
    key,
    privatePath,
    privateState,
  });
  deployWorker(target, name);
  uploadWorkerSettings(target, name, {
    APP_ORIGIN: address,
    SUPABASE_URL: "https://" + ref + ".supabase.co",
    SUPABASE_PUBLISHABLE_KEY: publishable,
    ...(secret ? { SUPABASE_SECRET_KEY: secret } : {}),
    ...stripe,
  });
  if (target === "production") rmSync(liveKeyFile, { force: true });
  await checkAddress(address);
  remember(entry.versions, liveVersion(target, name), "App update");
  save();
  console.log("Your " + label + " app is running: " + address);
}

async function main() {
  const args = options();
  const { step, target, yes } = args;
  if (args["dry-run"] || step === "plan" || (needsYes.includes(step) && !yes)) {
    preview(args);
    return;
  }
  if (step === "check") {
    const missing = await missingChecks(args);
    if (missing.length) return reportMissing(missing);
    console.log("Ready for " + target + ".");
    return;
  }
  if (step === "login") {
    console.log(descriptions.login);
    requireTool(
      wrangler(["login"], { env: { CI: "" } }),
      "Cloudflare sign-in did not finish. Run the login step again.",
    );
    console.log("Cloudflare sign-in is ready.");
    return;
  }
  if (step === "key-file") return keyFile(args.name);
  if (step === "forget") {
    for (const file of [tokenFile, liveKeyFile]) rmSync(file, { force: true });
    console.log("Removed the saved sign-in files.");
    return;
  }
  localFolder();
  const lock = ".local/hosted-change";
  try {
    mkdirSync(lock, { mode: 0o700 });
  } catch (error) {
    if (error.code === "EEXIST")
      throw new StepError(
        "Another hosted change is in progress. Wait for it to finish.",
      );
    throw error;
  }
  try {
    const config = configuration(target);
    if (target === "production" && productionPreflightSteps.includes(step)) {
      const missing = await missingChecks(args, config);
      if (missing.length) return reportMissing(missing);
    }
    await change({ ...args, ...config });
  } finally {
    rmSync(lock, { recursive: true, force: true });
  }
}

try {
  await main();
} catch (error) {
  console.error(
    error instanceof StepError
      ? error.message
      : "Could not finish the hosted step. Check the app files, tools and account settings before trying again.",
  );
  process.exitCode = 1;
}
