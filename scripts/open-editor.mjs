import { spawn, spawnSync } from "node:child_process";

export function editorCommand(file, platform = process.platform) {
  if (platform === "darwin")
    return { command: "open", args: ["-e", file], wait: true };
  if (platform === "win32")
    return { command: "notepad.exe", args: [file], wait: false };
  return { command: "xdg-open", args: [file], wait: true };
}

export async function openInEditor(file) {
  const { command, args, wait } = editorCommand(file);
  try {
    if (wait) return spawnSync(command, args, { stdio: "ignore" }).status === 0;
    const child = spawn(command, args, { detached: true, stdio: "ignore" });
    const opened = await new Promise((resolve) => {
      child.once("spawn", () => resolve(true));
      child.once("error", () => resolve(false));
    });
    child.unref();
    return opened;
  } catch {
    return false;
  }
}
