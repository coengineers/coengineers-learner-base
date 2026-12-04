import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  chmodSync,
  fstatSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, resolve } from "node:path";
import {
  localFolder,
  privateVars,
  setPrivateVars,
} from "./private-settings.mjs";
import {
  readPayment,
  stripeId,
  stripePrice,
  stripeRequest,
} from "./stripe-settings.mjs";

const version = "1.33.0";
const macChecksums = {
  arm64: "b3905ff547448e17055edadd5b60b51e6e1517a42a27879e60ec4c7ad736f5ea",
  x64: "8c1b842d86ffd22511ba9c5bb33e61b5319ebc1846827b7e0257045d6f3a7189",
};
const cached = resolve(".local/tools/stripe-" + version + "-" + process.arch);
const vars = ".dev.vars";
const keyFile = ".local/stripe-test-key";
const cliPresent = (file) =>
  spawnSync(file, ["--version"], { stdio: "ignore", timeout: 5000 }).status ===
  0;
const validKey = (key) => /^sk_test_[A-Za-z0-9_]+$/.test(key ?? "");

async function stripeCli() {
  if (cliPresent("stripe")) return "stripe";
  if (cliPresent(cached)) return cached;
  const hash = macChecksums[process.arch];
  if (process.platform !== "darwin" || !hash) {
    throw Error("Install the Stripe tool for this computer before listening.");
  }
  localFolder(".local");
  localFolder(".local/tools");
  const folder = mkdtempSync(".local/tools/stripe-");
  try {
    const arch = process.arch === "x64" ? "x86_64" : "arm64";
    const url =
      "https://github.com/stripe/stripe-cli/releases/download/v" +
      version +
      "/stripe_" +
      version +
      "_mac-os_" +
      arch +
      ".tar.gz";
    const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
    if (!response.ok) throw Error();
    const archive = Buffer.from(await response.arrayBuffer());
    if (createHash("sha256").update(archive).digest("hex") !== hash)
      throw Error();
    const path = folder + "/stripe.tar.gz";
    writeFileSync(path, archive, { mode: 0o600 });
    const extracted = spawnSync("tar", ["-xzf", path, "-C", folder, "stripe"], {
      stdio: "ignore",
    });
    if (extracted.status !== 0) throw Error();
    writeFileSync(cached, readFileSync(folder + "/stripe"), { mode: 0o700 });
    chmodSync(cached, 0o700);
    if (!cliPresent(cached)) throw Error();
    return cached;
  } catch {
    throw Error(
      "Could not verify or install the Stripe tool. Try again or install it before listening.",
    );
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

async function listen(key) {
  const cli = await stripeCli();
  const env = { ...process.env, STRIPE_API_KEY: key };
  const secret = spawnSync(cli, ["listen", "--print-secret"], {
    env,
    encoding: "utf8",
    timeout: 30_000,
    maxBuffer: 128 * 1024,
  });
  const value = secret.stdout
    ?.split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => stripeId(line, "whsec_"));
  if (secret.status !== 0 || !value)
    throw Error("Could not get the Stripe test signing secret.");
  setPrivateVars(vars, { STRIPE_WEBHOOK_SECRET: value });
  const child = spawn(
    cli,
    ["listen", "--forward-to", "http://127.0.0.1:8787/api/stripe/webhook"],
    {
      env,
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  let ready = false;
  let stopping = false;
  const stop = () => {
    stopping = true;
    child.kill("SIGTERM");
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
  const timeout = setTimeout(() => child.kill("SIGKILL"), 30_000);
  try {
    await new Promise((resolve, reject) => {
      child.once("error", reject);
      for (const stream of [child.stdout, child.stderr]) {
        let output = "";
        stream.setEncoding("utf8");
        stream.on("data", (chunk) => {
          if (ready || stopping) return;
          output = (output + chunk).slice(-4096);
          if (!/Ready! [^\r\n]*Your webhook signing secret is/.test(output))
            return;
          ready = true;
          clearTimeout(timeout);
          console.log("Forwarding Stripe test events to your app.");
        });
      }
      child.once("close", (code) =>
        stopping || (ready && code === 0) ? resolve() : reject(Error()),
      );
    });
  } catch {
    throw Error(
      "The Stripe listener stopped. Check the test key and try again.",
    );
  } finally {
    clearTimeout(timeout);
    for (const signal of ["SIGINT", "SIGTERM"]) {
      process.off(signal, stop);
    }
  }
}

async function main() {
  if (process.platform === "win32")
    throw Error("Local Stripe setup is not supported on Windows yet.");
  const [step, extra] = process.argv.slice(2);
  if (
    !["key-file", "save-key", "setup", "listen", "check"].includes(step) ||
    extra
  )
    throw Error("Choose key-file, save-key, setup, listen or check.");
  if (step === "key-file") {
    localFolder();
    try {
      writeFileSync(keyFile, "STRIPE_SECRET_KEY=\n", {
        flag: "wx",
        mode: 0o600,
      });
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
    chmodSync(keyFile, 0o600);
    const [editor, ...args] =
      process.platform === "darwin"
        ? ["open", "-e", keyFile]
        : ["xdg-open", keyFile];
    if (spawnSync(editor, args, { stdio: "ignore" }).status !== 0)
      throw Error(
        "Open .local/stripe-test-key in your text editor, then try again.",
      );
    console.log(
      "Paste your Stripe test secret key after the equals sign, save and close the file, then tell Claude.",
    );
    return;
  }
  if (step === "save-key") {
    const stdin = fstatSync(0);
    const input = stdin.isCharacterDevice()
      ? ""
      : readFileSync(0, "utf8").trim();
    const key = input || privateVars(keyFile).STRIPE_SECRET_KEY || "";
    if (key.startsWith("sk_live_"))
      throw Error("That is a live key. Nothing was saved.");
    if (!validKey(key))
      throw Error("Use a Stripe test secret key. Nothing was saved.");
    setPrivateVars(vars, { STRIPE_SECRET_KEY: key });
    if (!input) rmSync(keyFile, { force: true });
    console.log("Saved your Stripe test key in this app's local settings.");
    return;
  }
  const settings = privateVars(vars);
  const key = settings.STRIPE_SECRET_KEY;
  if (step === "check") {
    const missing = [
      !validKey(key) && "the Stripe test key",
      !stripeId(settings.STRIPE_PRICE_ID, "price_") && "the Stripe test price",
      !cliPresent("stripe") && !cliPresent(cached) && "the Stripe tool",
    ].filter(Boolean);
    for (const gap of missing) console.log("Missing: " + gap + ".");
    if (missing.length) process.exitCode = 1;
    else console.log("Your Stripe test key, price and tool are ready.");
    return;
  }
  if (!validKey(key))
    throw Error("Save a Stripe test secret key before running this step.");
  if (step === "listen") return listen(key);
  const payment = readPayment();
  const price = await stripePrice(
    stripeRequest(key),
    payment,
    basename(process.cwd()),
  );
  setPrivateVars(vars, { STRIPE_PRICE_ID: price });
  console.log(
    "Your price is ready in Stripe test mode: " + payment.label + ".",
  );
}

try {
  await main();
} catch (error) {
  console.error(
    error.constructor === Error && !error.code
      ? error.message
      : "Could not finish the local Stripe step.",
  );
  process.exitCode = 1;
}
