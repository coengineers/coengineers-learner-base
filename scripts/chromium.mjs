import { spawnSync } from "node:child_process";
import { pnpmCommand } from "./local-tools.mjs";

export async function openChromium(task) {
  const playwright = await import("@playwright/test").catch(() => {
    throw Error("Start the app first to install the browser tools.");
  });
  try {
    return await playwright.chromium.launch();
  } catch (error) {
    if (!error.message.includes("Executable doesn't exist")) {
      throw Error(
        "Chromium could not open. Close other browser windows and try again.",
      );
    }
  }

  console.log("Installing Chromium so this app can " + task + ".");
  const [file, ...args] = pnpmCommand(() => {});
  const install = spawnSync(
    file,
    [...args, "exec", "playwright", "install", "chromium"],
    {
      stdio: "ignore",
      windowsHide: true,
    },
  );
  if (install.status !== 0) {
    throw Error(
      "Chromium could not be installed. Check your internet connection and try again.",
    );
  }
  try {
    return await playwright.chromium.launch();
  } catch {
    throw Error(
      "Chromium could not open. Run pnpm exec playwright install chromium and try again.",
    );
  }
}
