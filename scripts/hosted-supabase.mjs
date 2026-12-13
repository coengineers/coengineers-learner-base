import { randomBytes } from "node:crypto";
import { chmodSync, cpSync, mkdtempSync, rmSync, statSync } from "node:fs";
import path, { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { StepError, requireTool, tool } from "./hosted-cloudflare.mjs";
import {
  localFolder,
  readOptional,
  saveFile,
  saveJson,
} from "./private-settings.mjs";

import { supabaseCommand } from "./local-tools.mjs";

export const supabaseRef = (ref) =>
  typeof ref === "string" && /^[a-z0-9]{20}$/.test(ref);

function accessToken() {
  const token = readOptional(".local/supabase-token").trim();
  if (!/^[a-zA-Z0-9_-]+$/.test(token))
    throw new StepError(
      "Save your Supabase access token before running this step.",
    );
  return token;
}

export async function supabaseApi(
  path,
  method = "GET",
  data,
  allowPending = false,
) {
  const token = accessToken();
  try {
    const response = await fetch("https://api.supabase.com/v1/" + path, {
      method,
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: data === undefined ? undefined : JSON.stringify(data),
      signal: AbortSignal.timeout(20_000),
      redirect: "error",
    });
    if (
      allowPending &&
      [404, 429, 500, 502, 503, 504].includes(response.status)
    )
      return null;
    if (response.ok)
      return response.status === 204 ? null : await response.json();
  } catch {
    // Keep Supabase's reply out of the terminal.
  }
  throw new StepError(
    "Supabase could not finish this step. Check your access token and project.",
  );
}

export async function supabaseOrganisation(account) {
  let organisations;
  try {
    organisations = await supabaseApi("organizations");
    if (!Array.isArray(organisations)) throw Error();
  } catch {
    throw new StepError(
      "a working Supabase access token. Check it in Supabase.",
    );
  }
  if (!organisations.length)
    throw new StepError(
      "a Supabase organisation. Create one in your Supabase account.",
    );
  const chosen =
    organisations.length === 1
      ? organisations[0]
      : account &&
        organisations.find(({ slug, id }) => [slug, id].includes(account));
  if (!chosen)
    throw new StepError(
      "In Supabase, choose the organisation that should own your app. Then tell Claude Code its short name.",
    );
  return chosen.slug ?? chosen.id;
}

export async function createProject({
  name,
  region,
  account,
  privatePath,
  privateState,
  otherRef,
}) {
  if (!privateState.ref) {
    const organisation = await supabaseOrganisation(account);
    const password = randomBytes(32).toString("base64url");
    const created = await supabaseApi("projects", "POST", {
      name,
      region,
      organization_slug: organisation,
      db_pass: password,
    });
    if (
      !supabaseRef(created?.ref ?? created?.id) ||
      (created.ref ?? created.id) === otherRef
    )
      throw new StepError("Supabase did not return a separate hosted project.");
    privateState.ref = created.ref ?? created.id;
    privateState.databasePassword = password;
    privateState.region = region;
    saveJson(privatePath, privateState);
  }
  for (let attempt = 0; attempt < 36; attempt++) {
    const project = await supabaseApi(
      "projects/" + privateState.ref,
      "GET",
      undefined,
      true,
    );
    if (project?.status === "ACTIVE_HEALTHY") return privateState.ref;
    if (attempt < 35) await wait(5000);
  }
  throw new StepError(
    "The new database is still getting ready. Run the same create step again in a few minutes.",
  );
}

export async function hostedAuth(
  ref,
  address,
  { previousAddress, enableSignup },
) {
  const settings = await supabaseApi("projects/" + ref + "/config/auth");
  const existing = (settings?.uri_allow_list ?? "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);
  const old = previousAddress && previousAddress + "/account";
  const urls = new Set([
    ...existing.filter((url) => url !== old),
    address + "/account",
  ]);
  await supabaseApi("projects/" + ref + "/config/auth", "PATCH", {
    site_url: address,
    uri_allow_list: [...urls].join(","),
    password_min_length: 12,
    mailer_autoconfirm: false,
    ...(enableSignup ? { disable_signup: false } : {}),
  });
}

export async function projectKeys(ref, secretNeeded) {
  const keys = await supabaseApi("projects/" + ref + "/api-keys?reveal=true");
  const select = (...names) =>
    names
      .map(
        (name) =>
          keys.find((key) => key.type === name || key.name === name)?.api_key,
      )
      .find(Boolean);
  const publishable = select("publishable", "anon");
  const secret = secretNeeded ? select("secret", "service_role") : undefined;
  if (!publishable || (secretNeeded && !secret))
    throw new StepError("Could not read the app's Supabase settings.");
  return { publishable, secret };
}

export function migrationCopyFilter(source, separator = path.sep) {
  return /^supabase(?:\/(?:config\.toml|migrations(?:\/[^/]+\.sql)?))?$/.test(
    source.replaceAll(separator, "/"),
  );
}

export function changeDatabase(target, ref, privateState) {
  if (privateState.ref !== ref || !privateState.databasePassword)
    throw new StepError(
      "This copy is missing the password saved when its hosted database was made.",
    );
  const env = {
    SUPABASE_ACCESS_TOKEN: accessToken(),
    SUPABASE_DB_PASSWORD: privateState.databasePassword,
    SUPABASE_DB_URL: undefined,
    DATABASE_URL: undefined,
    PGHOST: undefined,
    PGHOSTADDR: undefined,
    PGPORT: undefined,
    PGDATABASE: undefined,
    PGUSER: undefined,
    PGPASSWORD: undefined,
    PGSERVICE: undefined,
    PGSERVICEFILE: undefined,
  };
  localFolder();
  const [file, ...prefix] = supabaseCommand();
  const workdir = mkdtempSync(".local/hosted-" + target + "-db-");
  const supabase = (args, message) =>
    requireTool(
      tool(file, [...prefix, ...args, "--workdir", workdir, "--yes"], { env }),
      message,
    );
  try {
    cpSync("supabase", workdir + "/supabase", {
      recursive: true,
      filter: (source) => migrationCopyFilter(source),
    });
    supabase(
      ["link", "--project-ref", ref],
      "Could not connect to this copy's hosted database.",
    );
    if (readOptional(workdir + "/supabase/.temp/project-ref").trim() !== ref)
      throw new StepError(
        "Supabase did not link to the expected hosted database.",
      );
    if (target === "production") {
      localFolder(".local/backups");
      const folder = mkdtempSync(
        ".local/backups/" + new Date().toISOString().replaceAll(":", "-") + "-",
      );
      for (const [file, args] of [
        ["schema.sql", []],
        [
          "data.sql",
          ["--data-only", "--use-copy", "--schema", "public,auth,storage"],
        ],
      ]) {
        const path = resolve(folder, file);
        saveFile(path, "");
        supabase(
          ["db", "dump", "--linked", "--file", path, ...args],
          "Could not finish the live database backup. No database changes were sent.",
        );
        chmodSync(path, 0o600);
        if (!statSync(path).size)
          throw new StepError(
            "The live backup is empty. No database changes were sent.",
          );
      }
      console.log("Saved a private backup of the live database.");
    }
    supabase(
      ["db", "push", "--linked"],
      "Could not apply the database changes. Check the migrations in this copy.",
    );
  } finally {
    rmSync(workdir, { recursive: true, force: true });
  }
}

export async function prepareStagingMembers(ref) {
  const { secret, publishable } = await projectKeys(ref, true);
  const url = "https://" + ref + ".supabase.co/auth/v1/";
  const path = ".local/hosted-staging-members.json";
  const saved = readOptional(path);
  const members = saved
    ? JSON.parse(saved)
    : Object.fromEntries(
        ["a", "b"].map((letter) => [
          letter,
          {
            email:
              "member-" +
              letter +
              "-" +
              randomBytes(6).toString("hex") +
              "@example.test",
            password: randomBytes(24).toString("base64url"),
          },
        ]),
      );
  localFolder();
  saveJson(path, members);
  for (const member of [members.a, members.b]) {
    const request = (path, key, body, admin = false) =>
      fetch(url + path, {
        method: "POST",
        body: JSON.stringify(body),
        headers: {
          apikey: key,
          ...(admin && !key.startsWith("sb_secret_")
            ? { Authorization: "Bearer " + key }
            : {}),
          "Content-Type": "application/json",
        },
        redirect: "error",
        signal: AbortSignal.timeout(15_000),
      });
    const signIn = () =>
      request("token?grant_type=password", publishable, member);
    if ((await signIn()).ok) continue;
    const created = await request(
      "admin/users",
      secret,
      { ...member, email_confirm: true },
      true,
    );
    if (!created.ok || !(await signIn()).ok)
      throw new StepError(
        "Could not prepare both staging members. Check the project and run this step again.",
      );
  }
}
