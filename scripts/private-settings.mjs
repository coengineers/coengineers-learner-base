import {
  chmodSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { randomUUID } from "node:crypto";
import { parseEnv } from "node:util";

export function readOptional(path) {
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return "";
  }
}

export function localFolder(path = ".local") {
  mkdirSync(path, { recursive: true, mode: 0o700 });
  chmodSync(path, 0o700);
}

export function saveFile(path, contents, mode = 0o600) {
  const temporary = path + "." + randomUUID();
  try {
    writeFileSync(temporary, contents, { flag: "wx", mode });
    renameSync(temporary, path);
  } finally {
    rmSync(temporary, { force: true });
  }
}

export function saveJson(path, value, mode) {
  saveFile(path, JSON.stringify(value, null, 2) + "\n", mode);
}

export function privateVars(path) {
  return parseEnv(readOptional(path));
}

export function setPrivateVars(path, settings) {
  const lines = readOptional(path)
    .split(/\r?\n/)
    .filter((line) => {
      const key = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/.exec(
        line,
      )?.[1];
      return !key || !Object.hasOwn(settings, key);
    });
  while (lines.at(-1) === "") lines.pop();
  for (const [key, value] of Object.entries(settings)) {
    if (/[\r\n"]/.test(value)) throw Error("A setting could not be saved.");
    lines.push(key + '="' + value + '"');
  }
  saveFile(path, lines.join("\n") + "\n");
}
