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
import { openInEditor } from "./open-editor.mjs";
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
  supabaseApi,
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
const resendKeyFile = ".local/resend-key";
const keyFiles = {
  "supabase-token": {
    file: tokenFile,
    initial: "",
    description: "Open .local/supabase-token for your Supabase access token.",
    instructions:
      "Paste your Supabase access token into .local/supabase-token, then save and close it.",
  },
  stripe: {
    file: liveKeyFile,
    initial: "STRIPE_SECRET_KEY=\n",
    description: "Open .prod.vars for your live Stripe key.",
    instructions:
      "Paste your live Stripe secret key after STRIPE_SECRET_KEY= in .prod.vars, then save and close it.",
  },
  resend: {
    file: resendKeyFile,
    initial: "RESEND_API_KEY=\n",
    description: "Open .local/resend-key for your Resend sending key.",
    instructions:
      "Paste your Resend sending key after RESEND_API_KEY= in .local/resend-key, then save and close it.",
  },
};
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
  email:
    "Send your app's sign-up emails from your own address, through Resend.",
  forget:
    "Remove the saved Supabase token and any Stripe or Resend key files left here.",
};
const needsYes = [
  "create",
  "database",
  "deploy",
  "members",
  "back",
  "domain",
  "email",
];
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
        from: { type: "string" },
        sender: { type: "string" },
        to: { type: "string" },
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
  const { target, name, region, domain, from, sender, to } = values;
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
    (!Object.hasOwn(keyFiles, name) ||
      (name === "stripe" && target !== "production"))
  )
    throw new StepError(
      "Use --name supabase-token or --name resend, or use --target production --name stripe for the live Stripe key.",
    );
  if (
    (name !== undefined && step !== "key-file") ||
    (region !== undefined && step !== "create") ||
    (domain !== undefined && step !== "domain")
  )
    throw new StepError(
      "Use --name with key-file, --region with create or --domain with domain.",
    );
  if (step === "email") {
    const address = /^[^\s@<>"]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
    if (!address.test(from) || !address.test(to))
      throw new StepError(
        "Use --from with your sending address and --to with your own email address.",
      );
    if (!sender?.trim() || !/^[\p{L}\p{Nd} .'&-]{1,60}$/u.test(sender))
      throw new StepError(
        "Use --sender with a name of up to 60 characters. Use letters, numbers, spaces, full stops, apostrophes, ampersands or hyphens.",
      );
  } else if (from !== undefined || sender !== undefined || to !== undefined)
    throw new StepError(
      "Use --from, --sender and --to only with the email step.",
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
  if (step === "key-file") return keyFiles[args.name].description;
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
    "wrangler secret bulk --name <worker-name> with [hidden] on standard input";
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
        ? "Make .prod.vars with an empty Stripe key and open it in your text editor"
        : "Make " + keyFiles[name]?.file + " and open it in your text editor",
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
    email: [
      "Resend: POST /emails with [hidden] to send one test email to " +
        args.to +
        ".",
      "Supabase: PATCH " +
        config +
        " with [hidden] to send sign-up emails through smtp.resend.com.",
      "Remove .local/resend-key.",
      "Record the sender in hosted.json.",
    ],
    forget: [
      "Remove .local/supabase-token, .prod.vars and .local/resend-key if they exist.",
    ],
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

async function keyFile(name) {
  const { file, initial, instructions } = keyFiles[name];
  localFolder();
  try {
    writeFileSync(file, initial, {
      flag: "wx",
      mode: 0o600,
    });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
  chmodSync(file, 0o600);
  console.log(instructions);
  if (!(await openInEditor(file)))
    throw new StepError(
      "Could not open the editor. Open the file named above in your text editor.",
    );
}

async function sendTestEmail({ from, sender, to }, key, domain) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: JSON.stringify(sender) + " <" + from + ">",
      to: [to],
      subject: "Your app can send email",
      text:
        "This is a test from your app. Sign-up emails to your members will come from " +
        from +
        ".",
    }),
    redirect: "error",
    signal: AbortSignal.timeout(20_000),
  }).catch(() => null);
  const body = await response?.json().catch(() => null);
  if (response?.status === 200 && body?.id) return;
  if (
    response?.status === 403 &&
    body?.name === "validation_error" &&
    /not verified|verify/i.test(body.message)
  )
    throw new StepError(
      "Resend has not verified " +
        domain +
        " yet. In Resend, open Domains, check its records show Verified, then try again.",
    );
  if (response?.status === 401 || response?.status === 403)
    throw new StepError(
      "Resend did not accept the key. Make a new sending key in Resend and paste it again.",
    );
  throw new StepError(
    "Resend could not send the test email. Try again in a few minutes.",
  );
}

async function setupEmail(args) {
  const { entry, target, from, sender } = args;
  const domain = from.split("@")[1].toLowerCase();
  const liveDomain = entry.domain?.toLowerCase();
  if (
    target === "production" &&
    liveDomain &&
    domain !== liveDomain &&
    !domain.endsWith("." + liveDomain)
  )
    throw new StepError(
      "Use an address at your own domain, such as hello@" + liveDomain + ".",
    );
  const key =
    process.env.RESEND_API_KEY ?? privateVars(resendKeyFile).RESEND_API_KEY;
  if (!/^re_[A-Za-z0-9_]+$/.test(key))
    throw new StepError(
      "Paste your Resend sending key in .local/resend-key first. Run the key-file step with --name resend.",
    );
  await sendTestEmail(args, key, domain);
  await supabaseApi(
    "projects/" + entry.supabaseProjectRef + "/config/auth",
    "PATCH",
    {
      external_email_enabled: true,
      mailer_autoconfirm: false,
      smtp_admin_email: from,
      smtp_host: "smtp.resend.com",
      smtp_port: "465",
      smtp_user: "resend",
      smtp_pass: key,
      smtp_sender_name: sender,
      rate_limit_email_sent: 30,
    },
  );
  rmSync(resendKeyFile, { force: true });
  entry.email = {
    provider: "resend",
    from,
    sender,
    date: new Date().toISOString(),
  };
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

// Each version keeps its own settings, so it only works at the address it was saved with.
function remember(versions, version, note, address) {
  if (version && versions.at(-1)?.id !== version.id)
    versions.push({ ...version, note, address });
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
  const label = target === "production" ? "live" : target;
  if (step === "email") {
    await setupEmail(args);
    save();
    console.log(
      "Sign-up emails from your " +
        label +
        " app now come from " +
        args.from +
        ". A test email went to " +
        args.to +
        ".",
    );
    return;
  }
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
  if (step === "back") {
    if (entry.movingTo)
      throw new StepError(
        "Your app is part-way through its move to " +
          entry.movingTo +
          ". Run the domain step again to finish it, then go back if you still need to. Nothing was changed.",
      );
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
    if (entry.domain && previous.address !== address)
      throw new StepError(
        "The earlier version is from before your app moved to " +
          address +
          ", so it cannot be put back. Nothing was changed. Put the earlier code back, then run the deploy step.",
      );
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
    // Cloudflare takes no change of settings until the next upload.
    entry.versions.length = previousIndex + 1;
    entry.wentBack = true;
    save();
    await checkAddress(address);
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

  if (step === "domain" && entry.wentBack)
    throw new StepError(
      "You put an earlier version back. Run the deploy step before you change the address. Nothing was changed.",
    );
  const key = paymentKey(target, entry);
  if (step === "domain") {
    const next = domainAddress(args.domain);
    if (other.address && httpsAddress(other.address) === next)
      throw new StepError("Choose a different address from staging.");
    const current = liveVersion(target, name);
    remember(entry.versions, current, "Before the address change", address);
    entry.movingTo = next;
    save();
    await workerSource(target, name, args.domain, entry.domain);
    requireTool(
      wrangler(["triggers", "deploy", "--env", target, "--name", name]),
      "Cloudflare could not attach the domain. Check that the domain is on this Cloudflare account.",
    );
    uploadWorkerSettings(name, { APP_ORIGIN: next });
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
    delete entry.movingTo;
    remember(entry.versions, liveVersion(target, name), "Custom domain", next);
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
  remember(entry.versions, current, "Before the next update", address);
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
  // Saved now, so the domain step can run even if the checks below fail.
  delete entry.wentBack;
  save();
  uploadWorkerSettings(name, {
    APP_ORIGIN: address,
    SUPABASE_URL: "https://" + ref + ".supabase.co",
    SUPABASE_PUBLISHABLE_KEY: publishable,
    ...(secret ? { SUPABASE_SECRET_KEY: secret } : {}),
    ...stripe,
  });
  if (target === "production") rmSync(liveKeyFile, { force: true });
  await checkAddress(address);
  delete entry.movingTo;
  remember(entry.versions, liveVersion(target, name), "App update", address);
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
    for (const { file } of Object.values(keyFiles))
      rmSync(file, { force: true });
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
