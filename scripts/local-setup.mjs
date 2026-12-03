import { chmod, mkdir, readFile, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { setPrivateVars } from "./private-settings.mjs";
import { createClient } from "@supabase/supabase-js";
import { commandOutput, supabaseCommand } from "./local-tools.mjs";
try {
  await setup();
} catch (error) {
  console.error(
    error.constructor === Error && !error.code
      ? error.message
      : "Could not finish the local setup. Check that the local app's database is running.",
  );
  process.exitCode = 1;
}

async function setup() {
  const output = commandOutput(supabaseCommand(), "status", "-o", "json");
  if (!output) throw Error("The local database is not running.");
  const status = JSON.parse(output);
  if (
    new URL(status.API_URL).hostname !== "127.0.0.1" ||
    !status.API_URL.endsWith(":58321")
  )
    throw new Error("Use the local app database for this setup.");
  await mkdir(".local", { recursive: true, mode: 0o700 });
  const fixtures = await Promise.all([
    member("reviewer.json", "a"),
    member("member-b.json", "b"),
  ]);
  const admin = createClient(status.API_URL, status.SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
  const found = new Set();
  let page = 1;
  while (page && found.size < fixtures.length) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: 100,
    });
    if (error) throw Error("Could not read the local accounts.");
    for (const { email } of fixtures) {
      if (data.users.some((user) => user.email === email)) found.add(email);
    }
    page = data.nextPage;
  }
  for (const fixture of fixtures) {
    if (found.has(fixture.email)) continue;
    const { error } = await admin.auth.admin.createUser({
      ...fixture,
      email_confirm: true,
    });
    if (error) throw Error("Could not create a local test account.");
  }
  setPrivateVars(".dev.vars", { SUPABASE_PUBLISHABLE_KEY: status.ANON_KEY });
  console.log("Both local test accounts are ready.");
}

async function member(file, letter) {
  const path = ".local/" + file;
  try {
    const fixture = JSON.parse(await readFile(path, "utf8"));
    await chmod(path, 0o600);
    return fixture;
  } catch (error) {
    if (error.code !== "ENOENT")
      throw Error("Could not read a local test account.");
  }
  const fixture = {
    email:
      "member-" +
      letter +
      "-" +
      randomBytes(6).toString("hex") +
      "@example.test",
    password: randomBytes(24).toString("base64url"),
  };
  await writeFile(path, JSON.stringify(fixture), { mode: 0o600, flag: "wx" });
  return fixture;
}
