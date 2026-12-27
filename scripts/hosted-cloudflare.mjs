import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { delimiter, resolve } from "node:path";
import ts from "typescript";
import { format, resolveConfig } from "prettier";
import { saveFile } from "./private-settings.mjs";

export class StepError extends Error {}

export function tool(file, args, options = {}) {
  const { env, input, timeout = 300_000 } = options;
  return spawnSync(file, args, {
    env: { ...process.env, ...env, WRANGLER_SEND_METRICS: "false" },
    input,
    encoding: "utf8",
    timeout,
    maxBuffer: 8 * 1024 * 1024,
    stdio: [input === undefined ? "ignore" : "pipe", "pipe", "pipe"],
  });
}

export function wrangler(args, options = {}) {
  const env = {
    PATH: (process.env.PATH ?? "") + delimiter + resolve("node_modules/.bin"),
    CI: "true",
    ...options.env,
  };
  const script = resolve("node_modules/wrangler/bin/wrangler.js");
  if (existsSync(script))
    return tool(process.execPath, [script, ...args], { ...options, env });
  return tool("wrangler", args, { ...options, env });
}

export function requireTool(result, message) {
  if (result.status !== 0) throw new StepError(message);
  return result.stdout.trim();
}

export async function workerSource(target, name, domain, oldDomain) {
  const path = "wrangler.jsonc";
  const source = readFileSync(path, "utf8");
  const document = ts.parseJsonText(path, source);
  const object = document.statements[0]?.expression;
  const property = (parent, key) =>
    parent?.properties?.find((item) => item.name?.text === key)?.initializer;
  const environment = property(property(object, "env"), target);
  if (!environment || !ts.isObjectLiteralExpression(environment))
    throw new StepError(
      "The Worker settings are missing the " + target + " environment.",
    );
  const updates = { name };
  if (domain) {
    const current = ts.parseConfigFileTextToJson(path, source);
    if (current.error)
      throw new StepError("Check the Worker settings in wrangler.jsonc.");
    const routes = current.config.env[target].routes ?? [];
    if (!Array.isArray(routes) || current.config.env[target].route)
      throw new StepError(
        "Use the routes list in wrangler.jsonc for the custom domain.",
      );
    updates.routes = [
      ...routes.filter(
        (route) =>
          !route?.custom_domain || ![oldDomain, domain].includes(route.pattern),
      ),
      { pattern: domain, custom_domain: true },
    ];
    updates.workers_dev = false;
  }
  const edits = [];
  const added = [];
  for (const [key, value] of Object.entries(updates)) {
    const node = property(environment, key);
    if (node)
      edits.push({
        start: node.getStart(document),
        end: node.end,
        text: JSON.stringify(value),
      });
    else
      added.push("      " + JSON.stringify(key) + ": " + JSON.stringify(value));
  }
  if (added.length)
    edits.push({
      start: environment.getStart(document) + 1,
      end: environment.getStart(document) + 1,
      text:
        "\n" +
        added.join(",\n") +
        (environment.properties.length ? "," : "\n    "),
    });
  let next = source;
  for (const { start, end, text } of edits.sort((a, b) => b.start - a.start))
    next = next.slice(0, start) + text + next.slice(end);
  if (next !== source)
    saveFile(
      path,
      await format(next, { ...(await resolveConfig(path)), parser: "jsonc" }),
      0o644,
    );
}

export const workerVersion = (id) =>
  typeof id === "string" &&
  /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);

export function liveVersion(target, name, allowMissing = false) {
  const result = wrangler([
    "deployments",
    "status",
    "--env",
    target,
    "--name",
    name,
    "--json",
  ]);
  if (
    allowMissing &&
    (/\b10007\b/.test(result.stdout + result.stderr) ||
      /no deployments/i.test(result.stdout + result.stderr))
  )
    return null;
  const output = requireTool(
    result,
    "Could not read the app version on Cloudflare. Check your sign-in and Worker name.",
  );
  const state = JSON.parse(output);
  if (allowMissing && (state === null || state?.versions?.length === 0))
    return null;
  const versions = state?.versions;
  if (
    versions?.length !== 1 ||
    Number(versions[0].percentage) !== 100 ||
    !workerVersion(versions[0].version_id)
  )
    throw new StepError(
      "Cloudflare did not report one live version. Check the Worker deployments before continuing.",
    );
  const date = new Date(state.created_on);
  return {
    id: versions[0].version_id,
    date: Number.isNaN(date.valueOf())
      ? new Date().toISOString()
      : date.toISOString(),
  };
}

export function uploadWorkerSettings(name, settings) {
  // The name alone. With --env too, Wrangler adds the environment to the name
  // and saves the settings to another Worker.
  requireTool(
    wrangler(["secret", "bulk", "--name", name], {
      input: JSON.stringify(settings),
    }),
    "Cloudflare could not save the app's settings. Check the Worker and try again.",
  );
}

export function deployWorker(target, name) {
  const result = wrangler([
    "deploy",
    "--env",
    target,
    "--name",
    name,
    "--keep-vars",
  ]);
  if (
    result.status !== 0 &&
    /register[^\n]*workers\.dev subdomain|workers\.dev subdomain[^\n]*(?:required|register)|\b10063\b/i.test(
      result.stdout + result.stderr,
    )
  ) {
    throw new StepError(
      "In Cloudflare, open Workers & Pages and register your workers.dev subdomain, then try again.",
    );
  }
  requireTool(
    result,
    "Cloudflare could not put this version online. Check the Worker settings and try again.",
  );
}

export async function checkAddress(address) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const checks = await Promise.all(
      ["/api/health", "/api/ready"].map(async (path) => {
        try {
          const response = await fetch(address + path, {
            redirect: "error",
            signal: AbortSignal.timeout(7000),
          });
          return response.ok && (await response.json()).status === "ok";
        } catch {
          return false;
        }
      }),
    );
    if (checks.every(Boolean)) return;
    if (attempt < 5) await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  throw new StepError(
    "The app did not pass its health and database checks. Wait for the address to be ready and try again.",
  );
}
