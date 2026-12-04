import { commandOutput, supabaseCommand } from "../../scripts/local-tools.mjs";
import { memberA } from "./members";
import { createClient } from "@supabase/supabase-js";
export default async function setup() {
  const statusOutput = commandOutput(supabaseCommand(), "status", "-o", "json");
  if (!statusOutput) throw Error("Start the local database and try again.");
  const status = JSON.parse(statusOutput);
  if (new URL(status.API_URL).hostname !== "127.0.0.1")
    throw Error("Tests require local Supabase.");
  const fixture = memberA();
  const client = createClient(status.API_URL, status.ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.signInWithPassword(fixture);
  if (error || !data.user)
    throw Error("Run pnpm run setup to prepare local test identity.");
  const bucket = client.storage.from("private-files");
  const files = await bucket.list(data.user.id, { limit: 100 });
  if (files.error) throw Error("Local storage unavailable.");
  const generated = files.data
    .filter((file) =>
      /^(test|practice)-(desktop|mobile|firefox|webkit)-\d+\.txt$/.test(
        file.name,
      ),
    )
    .map((file) => data.user.id + "/" + file.name);
  if (generated.length) {
    const removed = await bucket.remove(generated);
    if (removed.error) throw Error("Could not remove the test files.");
  }
}
