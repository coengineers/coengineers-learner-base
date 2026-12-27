// Brings an older copy of the base app up to date, code as well as skills, on a new branch.
// A copy made with "Use this template" shares no history with the base app. So this finds the
// exact version the copy was made from, and brings in only what the base app changed since then.
// It stops, with nothing changed, when it cannot tell the founder's work from the base app's.
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const address = "https://github.com/coengineers/coengineers-learner-base.git";
const latest = "refs/coengineers/base";
const self = "scripts/update-app.mjs";
const versionFile = "base-version.json";
const absent = "0".repeat(40);

class Stop extends Error {}
const stop = (reason, next = "Bring this message to office hours.") => {
  throw new Stop(reason + " Nothing was changed. " + next);
};
const saveFirst = "Finish and save this week first, then update.";

function run(args, { input, env } = {}) {
  return execFileSync("git", ["-c", "core.quotePath=false", ...args], {
    encoding: "utf8",
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0", ...env },
    input,
    maxBuffer: 256 * 1024 * 1024,
    stdio: [input === undefined ? "ignore" : "pipe", "pipe", "ignore"],
    windowsHide: true,
  });
}
const git = (...args) => run(args).trim();
const attempt = (...args) => {
  try {
    return git(...args);
  } catch {
    return null;
  }
};
const list = (text) => text.split("\0").filter(Boolean);
const versionAt = (commit) =>
  JSON.parse(git("show", commit + ":" + versionFile));

/** Every changed file in Git's raw form: its path, and its state before and after. */
function rawChanges(...args) {
  const changes = [];
  const parts = run([
    ...args,
    "--raw",
    "--no-abbrev",
    "--no-renames",
    "-z",
  ]).split("\0");
  for (let i = 0; i < parts.length; i++) {
    const match = /:(\d+) (\d+) (\w+) (\w+) \w+$/.exec(parts[i]);
    if (!match) continue;
    const [, oldMode, newMode, before, after] = match;
    changes.push({ path: parts[++i], oldMode, newMode, before, after });
  }
  return changes;
}
const changesBetween = (from, to) =>
  new Map(
    rawChanges("diff-tree", "-r", from, to).map((item) => [item.path, item]),
  );

/** Builds a tree in an index of its own, so the founder's folder is not touched. */
function buildTree(start, edit) {
  const file = git("rev-parse", "--absolute-git-dir") + "/update-app-index";
  const env = { GIT_INDEX_FILE: file };
  try {
    run(["read-tree", start], { env });
    edit((entries) =>
      run(["update-index", "-z", "--index-info"], {
        env,
        input: entries.map((entry) => entry + "\0").join(""),
      }),
    );
    return run(["write-tree"], { env }).trim();
  } finally {
    rmSync(file, { force: true });
  }
}
const removal = (path) => "0 " + absent + "\t" + path;
const filesAt = (commit, path) =>
  list(run(["ls-tree", "-r", "-z", commit, "--", path]));

/** An older copy gets this file by hand. Take it out again, so the folder is as the founder saved it. */
function putBackThisFile() {
  const fetched = attempt("rev-parse", "FETCH_HEAD:" + self);
  if (!fetched || attempt("hash-object", self) !== fetched) return;
  if (attempt("ls-files", "--error-unmatch", self) === null)
    rmSync(self, { force: true });
  else attempt("checkout", "--", self);
}

function checkCopy() {
  putBackThisFile();
  const [major, minor] = git("--version").match(/\d+/g).map(Number);
  if (major < 2 || (major === 2 && minor < 38))
    stop("This needs Git 2.38 or newer.");
  if (
    attempt("rev-parse", "--show-prefix") !== "" ||
    attempt("cat-file", "-e", "HEAD:" + versionFile) === null ||
    versionAt("HEAD").base !== "coengineers-learner-base"
  )
    stop("This folder is not a copy of the CoEngineers base app.");
  const unsaved = list(
    run(["status", "--porcelain", "-z", "--untracked-files=all"]),
  ).map((line) => line.slice(3));
  if (unsaved.length)
    stop(
      "Your app has work that is not saved yet: " +
        unsaved.slice(0, 5).join(", ") +
        ".",
      saveFirst,
    );
  if (attempt("fetch", "--quiet", "origin", "main") === null)
    stop("Your app's copy on GitHub could not be read.");
  if (
    attempt("symbolic-ref", "--short", "HEAD") !== "main" ||
    git("rev-parse", "HEAD") !== git("rev-parse", "FETCH_HEAD")
  )
    stop("Your app is not on its saved main copy.", saveFirst);
  if (
    attempt(
      "fetch",
      "--quiet",
      "--no-tags",
      address,
      "+refs/heads/main:" + latest,
    ) === null
  )
    stop("The CoEngineers base app could not be read from GitHub.");
}

/** The base app commit this copy was made from, or last brought up to. */
function startingPoint() {
  const recorded = versionAt("HEAD").sourceCommit;
  if (recorded) {
    if (attempt("merge-base", "--is-ancestor", recorded, latest) !== null)
      return recorded;
  } else {
    const shared = attempt("merge-base", "HEAD", latest);
    if (shared) return shared;
    // GitHub's first commit in a new copy holds the same files as the base app that day.
    const versions = git("log", "--format=%T %H", latest).split("\n");
    for (const root of git("rev-list", "--max-parents=0", "HEAD").split("\n")) {
      const tree = git("rev-parse", root + "^{tree}");
      const match = versions.find((line) => line.startsWith(tree));
      if (match) return match.split(" ")[1];
    }
  }
  return stop(
    "I cannot tell which version of the base app this copy was made from.",
  );
}

/** The copy with every file that came from the base app put back to its starting point.
 * An older skills update leaves such files: they are not the founder's work. */
function founderWork(start) {
  const known = new Set(
    rawChanges("log", "-m", "--format=", latest).map(
      ({ path, after }) => path + "\0" + after,
    ),
  );
  const fromBase = [...changesBetween(start, "HEAD").values()].filter(
    ({ path, after }) => known.has(path + "\0" + after),
  );
  return buildTree("HEAD", (set) =>
    set(
      fromBase.map(({ path, oldMode, before }) =>
        before === absent
          ? removal(path)
          : oldMode + " " + before + "\t" + path,
      ),
    ),
  );
}

const identity = {
  GIT_AUTHOR_NAME: "update",
  GIT_AUTHOR_EMAIL: "update@example.invalid",
  GIT_COMMITTER_NAME: "update",
  GIT_COMMITTER_EMAIL: "update@example.invalid",
};

function merge(start, mine) {
  const commit = (tree, ...parent) =>
    run(["commit-tree", tree, ...parent, "-m", "update"], {
      env: identity,
    }).trim();
  const from = commit(start + "^{tree}");
  const args = [
    "-c",
    "merge.renames=false",
    "merge-tree",
    "--write-tree",
    "-z",
    "--name-only",
    "--no-messages",
    commit(mine, "-p", from),
    commit(latest + "^{tree}", "-p", from),
  ];
  try {
    return { tree: list(run(args))[0], conflicts: [] };
  } catch (error) {
    if (error.status !== 1) throw error;
    const [tree, ...conflicts] = list(error.stdout);
    return { tree, conflicts };
  }
}

/** An old Windows copy has Windows line endings in the folder. The update asks for plain ones.
 * Git compares both as the same file, so this changes no saved work. */
function plainLineEndings() {
  const files = list(run(["ls-files", "--eol", "-z"]))
    .map((line) => line.split("\t"))
    .filter(([state]) => /^i\/lf\s+w\/crlf\s.*eol=lf/.test(state))
    .map(([, path]) => path);
  for (const path of files)
    writeFileSync(
      path,
      readFileSync(path, "latin1").replaceAll("\r\n", "\n"),
      "latin1",
    );
  // The start script hides supabase/config.toml from Git once it holds this computer's project ID.
  const hidden = new Set(
    list(run(["ls-files", "-v", "-z"]))
      .filter((line) => line.startsWith("S "))
      .map((line) => line.slice(2)),
  );
  const seen = files.filter((path) => !hidden.has(path));
  if (seen.length)
    run(["add", "--pathspec-from-file=-", "--pathspec-file-nul"], {
      input: seen.join("\0"),
    });
}

function update() {
  checkCopy();
  const start = startingPoint();
  const current = versionAt("HEAD");
  const next = versionAt(latest);
  if (
    git("rev-parse", start + "^{tree}") === git("rev-parse", latest + "^{tree}")
  ) {
    console.log(
      "Your app already has the latest base app, " + next.version + ".",
    );
    return;
  }

  const mine = founderWork(start);
  const yours = changesBetween(start, mine);
  const theirs = changesBetween(start, latest);
  const database = (changes) =>
    [...changes.keys()].some((path) => path.startsWith("supabase/"));
  if (database(yours) && database(theirs))
    stop("Your app and the base app have both changed the database.");

  const { tree, conflicts } = merge(start, mine);
  // The founder's words win over the base app's. A clash in anything else needs a person.
  const words = (path) =>
    path === "apps/web/src/brand.ts" ||
    (path.endsWith(".md") && !path.startsWith(".claude/"));
  const settled = (path) => path === versionFile || path.startsWith(".github/");
  const clashes = conflicts.filter((path) => !words(path) && !settled(path));
  if (clashes.length)
    stop(
      "You and the base app have both changed the same lines in: " +
        clashes.join(", ") +
        ".",
    );
  const kept = conflicts.filter(words);

  const version = run(["hash-object", "-w", "--stdin"], {
    input:
      JSON.stringify(
        {
          ...current,
          version: next.version,
          sourceCommit: git("rev-parse", latest),
          sourceTag: undefined,
        },
        null,
        2,
      ) + "\n",
  }).trim();
  const result = buildTree(tree, (set) => {
    // GitHub refuses a push that changes .github/workflows unless the sign-in asked for that right.
    for (const path of [...kept, ".github"]) {
      set(filesAt(tree, path).map((entry) => removal(entry.split("\t")[1])));
      set(filesAt("HEAD", path));
    }
    set(["100644 " + version + "\t" + versionFile]);
  });

  // Week 14 sets the founder's name in Git. A folder that never got that far has none, and Git refuses to save.
  const named = attempt("var", "GIT_AUTHOR_IDENT") !== null;
  const commit = run(
    [
      "commit-tree",
      result,
      "-p",
      "HEAD",
      "-m",
      "Bring the base app up to " + next.version,
    ],
    { env: named ? {} : identity },
  ).trim();
  const branch =
    "base-update-" + new Date().toISOString().slice(0, 19).replace(/\D/g, "");
  const changed = [...changesBetween("HEAD", commit).keys()];
  git("switch", "--quiet", "-c", branch, commit);
  try {
    plainLineEndings();
    if (git("status", "--porcelain")) throw Error();
  } catch (error) {
    attempt("switch", "--quiet", "main");
    throw error;
  }

  const report = (label, paths) => {
    if (paths.length) console.log(label + ": " + paths.join(", "));
  };
  console.log(
    "The update from base " +
      current.version +
      " to " +
      next.version +
      " is ready on the branch " +
      branch +
      ". Your saved app has not changed.",
  );
  report("Kept as yours", kept);
  report(
    "Holds your changes and the new ones",
    [...yours.keys()].filter(
      (path) => theirs.has(path) && !kept.includes(path) && !settled(path),
    ),
  );
  report(
    "App files that change",
    changed.filter((path) => !path.startsWith(".claude/")),
  );
}

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
try {
  update();
} catch (error) {
  console.error(
    error instanceof Stop
      ? error.message
      : "The update could not finish. Your saved app has not changed. Bring this message to office hours.",
  );
  process.exitCode = 1;
} finally {
  attempt("update-ref", "-d", latest);
}
