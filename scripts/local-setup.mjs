import { mkdir, readFile, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { commandOutput, supabaseCommand } from "./local-tools.mjs";
const output = commandOutput(supabaseCommand(), "status", "-o", "json");
if (!output) throw Error("The local database is not running.");
const status = JSON.parse(output);
if (
  new URL(status.API_URL).hostname !== "127.0.0.1" ||
  !status.API_URL.endsWith(":58321")
)
  throw new Error("Refusing non-local setup.");
await mkdir(".local", { recursive: true, mode: 0o700 });
const path = ".local/reviewer.json";
let fixture;
try {
  fixture = JSON.parse(await readFile(path, "utf8"));
} catch {
  fixture = {
    email: "learner@example.test",
    password: randomBytes(24).toString("base64url"),
  };
}
const admin = createClient(status.API_URL, status.SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
let reviewerExists = false;
let page = 1;
while (page) {
  const { data, error } = await admin.auth.admin.listUsers({
    page,
    perPage: 100,
  });
  if (error) throw new Error("Cannot read local accounts.");
  reviewerExists = data.users.some((user) => user.email === fixture.email);
  if (reviewerExists) break;
  page = data.nextPage;
}
if (!reviewerExists) {
  const result = await admin.auth.admin.createUser({
    ...fixture,
    email_confirm: true,
  });
  if (result.error) throw new Error("Cannot create synthetic local account.");
}
await writeFile(path, JSON.stringify(fixture), { mode: 0o600 });
await writeFile(
  ".dev.vars",
  'SUPABASE_PUBLISHABLE_KEY="' + status.ANON_KEY + '"\n',
  { mode: 0o600 },
);
console.log("The local reviewer account is ready.");
