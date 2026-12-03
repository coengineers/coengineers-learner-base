import { spawnSync } from "node:child_process";
import { supabaseCommand } from "./local-tools.mjs";

try {
  const [file, ...args] = supabaseCommand();
  const result = spawnSync(file, [...args, ...process.argv.slice(2)], {
    stdio: "inherit",
  });
  if (result.error) throw Error("Could not run the Supabase CLI.");
  process.exitCode = result.status ?? 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
