import { randomUUID } from "node:crypto";
import { parseArgs } from "node:util";
import { createClient } from "@supabase/supabase-js";
import {
  hostedSettings,
  readMembers,
  stagingAddress,
} from "./hosted-settings.mjs";

function publicKey(value) {
  if (typeof value !== "string") return false;
  if (value.startsWith("sb_publishable_")) return true;
  try {
    return (
      JSON.parse(Buffer.from(value.split(".")[1], "base64url").toString())
        .role === "anon"
    );
  } catch {
    return false;
  }
}

async function check(target) {
  const base =
    target === "staging" ? stagingAddress() : "http://127.0.0.1:4310";
  const request = (path, options) =>
    fetch(base + path, {
      ...options,
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
  const config = await request("/api/config");
  if (!config.ok) return "Could not read the app settings.";
  const { url, publishableKey } = await config.json();
  if (target === "staging") {
    const ref = hostedSettings().staging.supabaseProjectRef;
    if (
      !/^[a-z0-9]{20}$/.test(ref) ||
      url !== "https://" + ref + ".supabase.co" ||
      !publicKey(publishableKey)
    ) {
      return "The app did not give a public sign-in setting for the staging database.";
    }
  } else if (url !== "http://127.0.0.1:58321") {
    return "The app did not give a local sign-in address.";
  }
  async function signIn(member) {
    const client = createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            redirect: "error",
            signal: AbortSignal.timeout(10_000),
          }),
      },
    });
    const { data } = await client.auth.signInWithPassword(member);
    if (!data.session || !data.user) return null;
    return {
      id: data.user.id,
      headers: { Authorization: "Bearer " + data.session.access_token },
    };
  }
  const members = readMembers(target);
  const [a, b] = await Promise.all([signIn(members.a), signIn(members.b)]);
  if (!a || !b || a.id === b.id)
    return "Could not sign in as two separate members.";
  const profile = "/api/trpc/profile";
  for (const actor of [a, b]) {
    const path =
      actor === b
        ? profile + "?input=" + encodeURIComponent(JSON.stringify({ id: a.id }))
        : profile;
    const response = await request(path, { headers: actor.headers });
    if (!response.ok) return "Could not check the member profiles.";
    if ((await response.json()).result?.data?.id !== actor.id)
      return "The app returned a profile for the wrong member.";
  }
  const file = "/api/files/member-check-" + randomUUID() + ".txt";
  for (const path of [profile, "/api/files", file]) {
    if ((await request(path)).status !== 401)
      return "The app did not refuse signed-out access.";
  }
  const uploaded = await request(file, {
    method: "PUT",
    headers: { ...a.headers, "Content-Type": "text/plain" },
    body: "Practice file for the member check.",
  });
  if (uploaded.status !== 201) return "Could not save the practice file.";
  let failure;
  try {
    if (!(await request(file, { headers: a.headers })).ok)
      failure = "The file owner could not open the practice file.";
    const other = await request(file, { headers: b.headers });
    if (other.ok) failure = "Member B could open member A's private file.";
    const listing = await request("/api/files", { headers: b.headers });
    if (!listing.ok) failure ??= "Could not check the private file list.";
    else if (
      (await listing.json()).some(({ name }) => file.endsWith("/" + name))
    )
      failure = "Member B could see member A's private file in the list.";
  } finally {
    if (!(await request(file, { method: "DELETE", headers: a.headers })).ok)
      failure ??= "Could not remove the practice file.";
  }
  return failure;
}

let failure;
try {
  const { values } = parseArgs({
    options: { target: { type: "string", default: "local" } },
  });
  failure = ["local", "staging"].includes(values.target)
    ? await check(values.target)
    : "Choose local or staging.";
} catch {
  failure =
    "Could not finish the check. Open the app and check that both practice members are ready.";
}
if (failure) process.exitCode = 1;
console.log(
  "Members kept apart: " + (failure ? "not passed. " + failure : "passed."),
);
