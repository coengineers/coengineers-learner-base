import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { supabaseCommand } from "./local-tools.mjs";
if (!process.argv.includes("--confirm-local-reset"))
  throw Error(
    "This removes local data. Run pnpm db:reset --confirm-local-reset only when ready.",
  );
const config = readFileSync("supabase/config.toml", "utf8");
const recordPath = ".local/supabase-project.json";
const record = existsSync(recordPath)
  ? JSON.parse(readFileSync(recordPath, "utf8"))
  : null;
const currentId = config.match(/^project_id\s*=\s*"([a-z0-9-]+)"/m)?.[1];
if (
  !config.includes('project_id = "coengineers-learner-base"') &&
  !(record?.id === currentId && record?.folder === realpathSync("."))
)
  throw Error("Unexpected project.");
const [supabase, ...args] = supabaseCommand();
execFileSync(supabase, [...args, "db", "reset", "--local"], {
  stdio: "inherit",
});
execFileSync(process.execPath, ["scripts/local-setup.mjs"], {
  stdio: "inherit",
});
