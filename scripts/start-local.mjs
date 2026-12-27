import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  chmod,
  mkdir,
  readFile,
  realpath,
  unlink,
  writeFile,
} from "node:fs/promises";
import { existsSync } from "node:fs";
import { createConnection, createServer } from "node:net";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { startInBackground } from "./background.mjs";
import {
  commandOutput,
  pnpmCommand,
  portProblem,
  supabaseCommand,
} from "./local-tools.mjs";

const windows = process.platform === "win32";
const webPort = 4310;
const apiPort = 8787;
const url = "http://127.0.0.1:" + webPort;
const configPath = "supabase/config.toml";
const projectRecord = ".local/supabase-project.json";
const docker = [windows ? "docker.exe" : "docker"];
const git = [windows ? "git.exe" : "git"];
const dockerHelp =
  "Open Docker Desktop, wait until it says it is running, then run this again.";
const supabaseHelp =
  "The local database could not start. Check Docker Desktop and your internet connection, then run this again.";
const startHelp =
  "The app did not open. Run node scripts/start-local.mjs again, or bring the one line Claude showed you to office hours.";
const children = new Set();
const control = createServer();
let endpoint;
let stopping = false;
let stopDatabaseRequested = false;
let finish;
const finished = new Promise((resolve) => (finish = resolve));

function run([file, ...args], more, server = false) {
  const child = spawn(file, [...args, ...more], {
    stdio: "ignore",
    detached: !windows,
    windowsHide: true,
  });
  const result = new Promise((resolve) => {
    child.once("error", () => resolve(false));
    child.once("exit", (code) => resolve(code === 0));
  });
  const job = { child, result };
  children.add(job);
  if (!server) void result.then(() => children.delete(job));
  return result;
}

async function stopChildren() {
  const jobs = [...children];
  for (const { child } of jobs) {
    if (!child.pid) continue;
    if (windows) {
      spawnSync("taskkill.exe", ["/pid", String(child.pid), "/t", "/f"], {
        stdio: "ignore",
        windowsHide: true,
      });
    } else {
      try {
        process.kill(-child.pid, "SIGTERM");
      } catch {
        // The process has already ended.
      }
    }
  }
  await Promise.race([
    Promise.all(jobs.map((job) => job.result)),
    delay(3000, undefined, { ref: false }),
  ]);
  if (!windows) {
    for (const { child } of jobs) {
      if (!child.pid) continue;
      try {
        process.kill(-child.pid, "SIGKILL");
      } catch {
        // The process group has already ended.
      }
    }
  }
}

function listen(server, options) {
  return new Promise((resolve, reject) => {
    const failed = (error) => {
      server.removeListener("listening", ready);
      reject(error);
    };
    const ready = () => {
      server.removeListener("error", failed);
      resolve();
    };
    server.once("error", failed);
    server.once("listening", ready);
    server.listen(options);
  });
}

function askStarter(request) {
  return new Promise((resolve, reject) => {
    const socket = createConnection(endpoint, () =>
      socket.write(request + "\n"),
    );
    socket.setEncoding("utf8");
    socket.once("error", reject);
    socket.once("data", (response) => {
      socket.destroy();
      resolve(response.trim());
    });
    socket.once("end", () => reject(Error(startHelp)));
  });
}

async function claimStarter() {
  // A starter that has just stopped can hold its name for a moment longer.
  const deadline = Date.now() + 10_000;
  for (;;) {
    try {
      await listen(control, endpoint);
      break;
    } catch (error) {
      if (error.code !== "EADDRINUSE") throw error;
    }
    try {
      await askStarter("status");
      return false;
    } catch (error) {
      if (Date.now() > deadline) throw error;
      // Nothing answers here any more, so the name was left behind.
      if (!windows && error.code === "ECONNREFUSED")
        await unlink(endpoint).catch(() => {});
    }
    await delay(200);
  }
  if (!windows) await chmod(endpoint, 0o600);
  return true;
}

async function checkPorts(ports, ownedPorts = new Set()) {
  await Promise.all(
    ports.map(async (port) => {
      if (ownedPorts.has(port)) return;
      // macOS can bind a wildcard even when an address on that port is in use.
      for (const host of ["127.0.0.1", "0.0.0.0", "::1", "::"]) {
        const probe = createServer();
        try {
          await listen(probe, { port, host, ipv6Only: host === "::" });
          await new Promise((resolve) => probe.close(resolve));
        } catch (error) {
          if (
            host.includes(":") &&
            ["EAFNOSUPPORT", "EADDRNOTAVAIL"].includes(error.code)
          )
            continue;
          throw Error(portProblem(port, error.code));
        }
      }
    }),
  );
}

function dockerOutput(...args) {
  const output = commandOutput(docker, ...args);
  if (output === null) throw Error(dockerHelp);
  return output;
}

function resources(id, label) {
  const containers = dockerOutput("ps", "-aq", "--no-trunc", "--filter", label);
  const networks = dockerOutput(
    "network",
    "ls",
    "-q",
    "--no-trunc",
    "--filter",
    "name=^supabase_network_" + id + "$",
  );
  const volumes = dockerOutput(
    "volume",
    "ls",
    "-q",
    "--filter",
    "name=^supabase_.+_" + id + "$",
  );
  return [containers, networks, volumes].flatMap((list) =>
    list ? list.split(/\r?\n/) : [],
  );
}

async function localProject(folder, hash, stoppingOnly = false) {
  const config = await readFile(configPath, "utf8");
  const project = config.match(
    /^project_id[ \t]*=[ \t]*["']([a-zA-Z0-9_-]+)["']/m,
  );
  const api = config.match(/^\[api\][ \t]*\r?\n([^\[]*)/m)?.[1];
  const port = Number(api?.match(/^port[ \t]*=[ \t]*(\d+)/m)?.[1]);
  if (!project || !port) {
    throw Error(
      "The local database settings are incomplete. Check supabase/config.toml and run this again.",
    );
  }
  const ports = [
    ...config.matchAll(/^[ \t]*(?:[\w-]+_)?port[ \t]*=[ \t]*(\d+)/gm),
  ].map((match) => Number(match[1]));
  const record = existsSync(projectRecord)
    ? JSON.parse(await readFile(projectRecord, "utf8"))
    : null;
  if (stoppingOnly && !record) return null;

  const name =
    basename(folder)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 30) || "app";
  const id = name + "-" + hash;
  const label = "label=com.supabase.cli.project=" + id;
  const clash = () =>
    Error(
      "The local database project for port " +
        port +
        " belongs to another app. Open the original app folder or put this copy in a new folder.",
    );
  if (
    record &&
    (record.folder !== folder || record.id !== id || project[1] !== id)
  ) {
    throw clash();
  }
  if (
    resources(id, label).some(
      (resource) => !record?.resources?.includes(resource),
    )
  ) {
    throw clash();
  }

  return { config, id, label, port, ports, project };
}

async function stopDatabase(folder, hash) {
  if (!existsSync(projectRecord)) return;
  dockerOutput("info", "--format", "{{.OSType}}");
  const project = await localProject(folder, hash, true);
  if (
    !(await run(
      supabaseCommand(() => {}),
      ["stop", "--project-id", project.id],
    ))
  ) {
    throw Error(
      "The local database did not stop. Check Docker Desktop and run node scripts/start-local.mjs --stop again.",
    );
  }
}

async function waitForApp() {
  const deadline = Date.now() + 60_000;
  do {
    const checks = await Promise.all(
      ["/", "/api/ready"].map(async (path) => {
        try {
          const response = await fetch(url + path, {
            redirect: "manual",
            signal: AbortSignal.timeout(2000),
          });
          await response.body?.cancel();
          return response.status === 200;
        } catch {
          return false;
        }
      }),
    );
    if (checks.every(Boolean)) return true;
    if (!stopping) await delay(400);
  } while (!stopping && Date.now() < deadline);
  return false;
}

async function start(folder, hash) {
  console.log("Checking the tools this app needs.");
  const pnpm = pnpmCommand();
  dockerOutput("info", "--format", "{{.OSType}}");
  const supabase = supabaseCommand();
  const project = await localProject(folder, hash);
  const published = dockerOutput(
    "ps",
    "--filter",
    project.label,
    "--format",
    "{{.Ports}}",
  );
  const ownedPorts = new Set(
    [...published.matchAll(/:(\d+)->\d+\/tcp/g)].map((match) =>
      Number(match[1]),
    ),
  );
  await checkPorts([webPort, apiPort]);
  await checkPorts([...new Set(project.ports)], ownedPorts);
  if (stopping) return;
  const changedId = project.id !== project.project[1];
  if (changedId) {
    const line = project.project[0].replace(project.project[1], project.id);
    await writeFile(
      configPath,
      project.config.replace(project.project[0], line),
    );
  }
  if (
    commandOutput(git, "ls-files", "--error-unmatch", "--", configPath) !==
      null &&
    commandOutput(git, "update-index", "--skip-worktree", configPath) === null
  ) {
    if (changedId) await writeFile(configPath, project.config);
    throw Error(
      "Git could not keep the local database project ID out of commits. Check this folder's Git settings and try again.",
    );
  }
  const manifest = JSON.parse(await readFile("package.json", "utf8"));
  const packages = Object.keys({
    ...manifest.dependencies,
    ...manifest.devDependencies,
  });
  const installedLock = await readFile(
    "node_modules/.pnpm/lock.yaml",
    "utf8",
  ).catch(() => null);
  if (
    installedLock !== (await readFile("pnpm-lock.yaml", "utf8")) ||
    packages.some((pkg) => !existsSync(join("node_modules", pkg)))
  ) {
    console.log("Installing the app's packages. This may take a few minutes.");
    if (!(await run(pnpm, ["install", "--frozen-lockfile"]))) {
      throw Error(
        "The app's packages could not be installed. Check your internet connection and run this again.",
      );
    }
  }
  if (stopping) return;

  if (
    ownedPorts.has(project.port) &&
    commandOutput(supabase, "status", "-o", "json") !== null
  ) {
    console.log("Using this app's running database.");
  } else {
    await localProject(folder, hash);
    await checkPorts(project.ports, ownedPorts);
    if (stopping) return;
    console.log(
      "Starting the local database. The first start may take a few minutes.",
    );
    const started = await run(supabase, ["start", "--yes"]);
    await writeFile(
      projectRecord,
      JSON.stringify({
        folder,
        id: project.id,
        resources: resources(project.id, project.label),
      }),
      { mode: 0o600 },
    );
    if (!started && !stopping) {
      await checkPorts(project.ports, ownedPorts);
      throw Error(supabaseHelp);
    }
  }
  if (stopping) return;

  console.log("Applying any new database changes.");
  if (!(await run(supabase, ["migration", "up", "--local"]))) {
    throw Error(
      "A new database change could not be applied. Check the newest file in supabase/migrations and run this again.",
    );
  }
  if (stopping) return;

  console.log("Preparing the local reviewer account.");
  if (!(await run(pnpm, ["run", "setup"]))) {
    throw Error(
      "The local reviewer account could not be prepared. Check Docker Desktop and run this again.",
    );
  }
  if (stopping) return;
  console.log("Building the app.");
  if (!(await run(pnpm, ["run", "build"]))) {
    throw Error(
      "The app could not be built. Run pnpm build to check what failed.",
    );
  }
  if (stopping) return;

  await checkPorts([webPort, apiPort]);
  if (stopping) return;
  console.log("Starting the app and checking that it opens.");
  const servers = Promise.race([
    run(
      pnpm,
      ["run", "dev:api", "--ip", "127.0.0.1", "--inspector-port", "0"],
      true,
    ),
    run(pnpm, ["run", "dev"], true),
  ]);
  if (await Promise.race([waitForApp(), servers.then(() => false)])) {
    console.log("Your app is running: " + url);
    await Promise.race([finished, servers]);
  }
  if (!stopping) throw Error(startHelp);
}

async function main() {
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < 22 || (major === 22 && minor < 19)) {
    throw Error(
      "This app needs Node 22.19 or newer. Install it from https://nodejs.org, then run this again.",
    );
  }
  const args = process.argv.slice(2);
  const stop = args[0] === "--stop";
  const background = args[0] === "--background";
  if (args.length > 1 || (args.length && !stop && !background)) {
    throw Error(
      "Run node scripts/start-local.mjs to start the app, add --background to start it and carry on, or add --stop to stop it.",
    );
  }

  const folder = await realpath(fileURLToPath(new URL("..", import.meta.url)));
  if (background) {
    startInBackground({
      script: import.meta.filename,
      args: [],
      cwd: folder,
      log: ".local/start.log",
    });
    console.log(
      "Starting your app. It keeps running after this. Its progress is in .local/start.log.",
    );
    return;
  }
  process.chdir(folder);
  const hash = createHash("sha256").update(folder).digest("hex").slice(0, 12);
  const temp = join(tmpdir(), "ce-" + (process.getuid?.() ?? ""));
  if (!windows) await mkdir(temp, { recursive: true, mode: 0o700 });
  endpoint = windows
    ? "\\\\.\\pipe\\coengineers-" + hash
    : join(temp, hash + ".sock");

  if (!(await claimStarter())) {
    if (stop) {
      console.log("Stopping this app and its local database.");
      if ((await askStarter("stop")) !== "stopped") {
        throw Error(
          "The local database did not stop. Check Docker Desktop and run node scripts/start-local.mjs --stop again.",
        );
      }
      console.log("Stopped. Your local data is saved.");
    } else {
      console.log("Checking the app already open from this folder.");
      if (!(await waitForApp())) throw Error(startHelp);
      console.log("Your app is running: " + url);
    }
    return;
  }

  const replies = new Set();
  control.on("connection", (socket) => {
    socket.on("error", () => socket.destroy());
    socket.setTimeout(5000, () => socket.destroy());
    socket.once("data", (data) => {
      if (data.toString().trim() === "stop") {
        socket.setTimeout(0);
        replies.add(socket);
        stopDatabaseRequested = true;
        interrupt();
      } else {
        socket.end("here\n");
      }
    });
  });
  let stoppingChildren;
  function interrupt() {
    if (stopping) return;
    stopping = true;
    finish();
    stoppingChildren = stopChildren();
  }
  process.on("SIGINT", interrupt);
  process.on("SIGTERM", interrupt);

  try {
    if (stop) {
      console.log("Stopping this app and its local database.");
    } else {
      await mkdir(".local", { recursive: true, mode: 0o700 });
      await start(folder, hash);
    }
  } catch (error) {
    if (!stopping) throw error;
  } finally {
    stopping = true;
    await (stoppingChildren ?? stopChildren());
    try {
      if (stop || stopDatabaseRequested) await stopDatabase(folder, hash);
      for (const reply of replies) reply.end("stopped\n");
    } catch (error) {
      for (const reply of replies) reply.end("failed\n");
      throw error;
    } finally {
      control.close();
    }
  }
  if (stop) console.log("Stopped. Your local data is saved.");
}

try {
  await main();
} catch (error) {
  // Child output and internal errors can contain private values.
  console.error(
    error.constructor === Error && !error.code ? error.message : startHelp,
  );
  process.exitCode = 1;
}
