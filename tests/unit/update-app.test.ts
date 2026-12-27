import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

// Each test runs Git many times, and a Windows PC can take ten seconds over it.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const script = "scripts/update-app.mjs";
const address = "https://github.com/coengineers/coengineers-learner-base.git";
const lines = (...changed: string[]) =>
  [...changed, "two", "three", "four", "five", "six", "seven", ""].join("\n");
const baseFiles = {
  "base-version.json": '{ "base": "coengineers-learner-base", "version": "1" }',
  "README.md": lines("# Your app"),
  "apps/web/src/brand.ts": lines('name: "Your app"'),
  "apps/web/src/App.tsx": lines("routes"),
  "scripts/start.mjs": lines("start"),
  "docs/OLD.md": "old",
  "supabase/config.toml": 'project_id = "base"\n',
  ".claude/skills/week/SKILL.md": "week, first words",
  ".github/workflows/verify.yml": "first check",
};

let root: string;
let env: NodeJS.ProcessEnv;
const at = (...path: string[]) => join(root, ...path);
const git = (repo: string, ...args: string[]) =>
  execFileSync("git", args, { cwd: at(repo), encoding: "utf8", env }).trim();
const read = (file: string) => readFileSync(at("app", file), "utf8");
function save(repo: string, files: Record<string, string | null>) {
  for (const [name, text] of Object.entries(files)) {
    if (text === null) rmSync(at(repo, name));
    else {
      mkdirSync(dirname(at(repo, name)), { recursive: true });
      writeFileSync(at(repo, name), text);
    }
  }
  git(repo, "add", "-A");
  git(repo, "commit", "-qm", "save");
}
function saveApp(files: Record<string, string | null>) {
  save("app", files);
  git("app", "push", "-q", "origin", "main");
}
function release(files: Record<string, string | null>) {
  mkdirSync(at("base/scripts"), { recursive: true });
  copyFileSync(resolve(script), at("base", script));
  save("base", files);
}
/** What Claude runs: fetch the base app, take this one file from it, run it. */
function update() {
  git("app", "fetch", "-q", address, "main");
  git("app", "restore", "--source=FETCH_HEAD", "--", script);
  const result = spawnSync(process.execPath, [script], {
    cwd: at("app"),
    encoding: "utf8",
    env,
  });
  return { status: result.status, said: result.stdout + result.stderr };
}

beforeEach(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), "update-app-")));
  const config = at("gitconfig");
  writeFileSync(
    config,
    `[user]\nname = Test\nemail = test@example.invalid\n[core]\nautocrlf = false\n[url ${JSON.stringify(at("base").replaceAll("\\", "/"))}]\ninsteadOf = ${address}\n`,
  );
  env = { ...process.env, GIT_CONFIG_GLOBAL: config, GIT_CONFIG_NOSYSTEM: "1" };
  for (const repo of ["base", "app"]) {
    mkdirSync(at(repo));
    git(repo, "init", "-q", "-b", "main");
  }
  save("base", { "base-version.json": "{}" });
  save("base", baseFiles);
  // "Use this template" makes one new commit with the same files and no shared history.
  save("app", baseFiles);
  execFileSync("git", ["init", "-q", "--bare", "-b", "main", at("github")], {
    env,
  });
  git("app", "remote", "add", "origin", at("github"));
  git("app", "push", "-q", "-u", "origin", "main");
});
afterEach(() =>
  rmSync(root, {
    recursive: true,
    force: true,
    maxRetries: 20,
    retryDelay: 100,
  }),
);

const nextVersion = {
  "base-version.json": '{ "base": "coengineers-learner-base", "version": "2" }',
};

it("works in a folder that has no name set for Git", () => {
  release(nextVersion);
  const config = at("gitconfig");
  writeFileSync(
    config,
    readFileSync(config, "utf8").replace(
      /name = .*\nemail = .*/,
      "useConfigOnly = true",
    ),
  );
  expect(update()).toMatchObject({
    status: 0,
    said: expect.stringContaining("from base 1 to 2 is ready on the branch"),
  });
  expect(git("app", "log", "-1", "--format=%an <%ae>")).toBe(
    "update <update@example.invalid>",
  );
});

it("brings in code and skills on a branch and keeps the founder's work", () => {
  const work = {
    "README.md": lines("# Second Saddle"),
    "apps/web/src/brand.ts": lines('name: "Second Saddle"'),
    "apps/web/src/App.tsx": lines("routes", "bookings"),
    "apps/web/src/features/Bookings.tsx": "Book a repair, £45",
    "supabase/migrations/1_bookings.sql": "create table bookings;",
    "docs/epics/epic-1/goal.md": "Epic 1",
    "docs/OLD.md": null,
  };
  saveApp(work);
  const local = 'project_id = "second-saddle"\n';
  writeFileSync(at("app/supabase/config.toml"), local);
  git("app", "update-index", "--skip-worktree", "supabase/config.toml");
  const main = git("app", "rev-parse", "main");
  release({
    ...nextVersion,
    "README.md": lines("# Your app", "New help"),
    "apps/web/src/brand.ts": lines('name: "Your new app"'),
    "docs/OLD.md": "newer",
    "scripts/start.mjs": lines("start in the background"),
    "scripts/new.mjs": "new",
    ".claude/skills/week/SKILL.md": "week, better words",
    ".github/workflows/verify.yml": "second check",
  });

  const { status, said } = update();
  expect(status, said).toBe(0);
  expect(said).toContain("The update from base 1 to 2 is ready on the branch");
  expect(git("app", "branch", "--show-current")).toMatch(/^base-update-\d+$/);
  expect(git("app", "status", "--porcelain")).toBe("");
  expect(git("app", "rev-parse", "main")).toBe(main);
  for (const [file, text] of Object.entries(work))
    if (text === null) expect(existsSync(at("app", file))).toBe(false);
    else expect(read(file), file).toBe(text);
  expect(read("supabase/config.toml")).toBe(local);
  expect(read("scripts/start.mjs")).toBe(lines("start in the background"));
  expect(read("scripts/new.mjs")).toBe("new");
  expect(read(".claude/skills/week/SKILL.md")).toBe("week, better words");
  expect(read(".github/workflows/verify.yml")).toBe("first check");

  // Saved the way the weeks save: one squash merge. The next update starts from here.
  const branch = git("app", "branch", "--show-current");
  git("app", "switch", "-q", "main");
  git("app", "merge", "-q", "--squash", branch);
  git("app", "commit", "-qm", "update");
  git("app", "push", "-q", "origin", "main");
  expect(update().said).toBe("Your app already has the latest base app, 2.\n");
  release({ "scripts/start.mjs": lines("start again") });
  expect(update().status).toBe(0);
  expect(read("scripts/start.mjs")).toBe(lines("start again"));
  expect(read("README.md")).toBe(work["README.md"]);
}, 60_000);

it("does not take an earlier skills update for the founder's work", () => {
  release({ ".claude/skills/week/SKILL.md": "week, second words" });
  saveApp({
    ".claude/skills/week/SKILL.md": "week, second words",
    ".claude/skills/own/SKILL.md": "the founder's own",
  });
  release({ ".claude/skills/week/SKILL.md": "week, third words" });
  const { status, said } = update();
  expect(status, said).toBe(0);
  expect(read(".claude/skills/week/SKILL.md")).toBe("week, third words");
  expect(read(".claude/skills/own/SKILL.md")).toBe("the founder's own");
}, 60_000);

it("gives an old Windows copy plain line endings", () => {
  rmSync(at("app"), { recursive: true });
  git(".", "clone", "-q", "-c", "core.autocrlf=true", at("github"), "app");
  expect(read("apps/web/src/App.tsx")).toContain("\r\n");
  release({ ...nextVersion, ".gitattributes": "* text=auto eol=lf\n" });
  const { status, said } = update();
  expect(status, said).toBe(0);
  expect(git("app", "status", "--porcelain")).toBe("");
  for (const file of ["apps/web/src/App.tsx", "supabase/config.toml"])
    expect(read(file)).toBe(baseFiles[file as keyof typeof baseFiles]);
}, 60_000);

it.each([
  [
    "work that is not saved",
    () => writeFileSync(at("app/new.md"), "mine"),
    "Your app has work that is not saved yet: new.md.",
  ],
  [
    "an unfinished week",
    () => git("app", "switch", "-qc", "week-15"),
    "Your app is not on its saved main copy.",
  ],
  [
    "code changed on both sides",
    () => saveApp({ "scripts/start.mjs": lines("my start") }),
    "You and the base app have both changed the same lines in: scripts/start.mjs.",
  ],
  [
    "a database changed on both sides",
    () => {
      saveApp({ "supabase/migrations/2_mine.sql": "mine" });
      release({ "supabase/migrations/1_base.sql": "base" });
    },
    "Your app and the base app have both changed the database.",
  ],
  [
    "a copy it does not recognise",
    () => {
      git("app", "checkout", "-q", "--orphan", "other");
      save("app", { "extra.txt": "not in any base app" });
      git("app", "branch", "-M", "other", "main");
      git("app", "push", "-qf", "origin", "main");
    },
    "I cannot tell which version of the base app this copy was made from.",
  ],
])(
  "stops for %s and changes nothing",
  (_name, prepare, message) => {
    release({ ...nextVersion, "scripts/start.mjs": lines("new start") });
    prepare();
    const state = () => [
      git("app", "rev-parse", "HEAD"),
      git("app", "branch", "-a"),
      git("app", "status", "--porcelain"),
    ];
    const before = state();
    const { status, said } = update();
    expect(status).toBe(1);
    expect(said).toContain(message + " Nothing was changed.");
    expect(state()).toEqual(before);
  },
  60_000,
);
