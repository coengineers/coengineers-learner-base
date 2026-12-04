// steps.json is an array of { "name": "home", "path": "/", "actions": [], "caption": "Home" }.
// Actions are { "click": "Open" }, { "fill": { "label": "Your name", "value": "Sam" } },
// { "press": "Enter" }, { "waitFor": "Saved" }, { "mask": "Email address" },
// { "scrollTo": "Your orders" } or, when a label shows more than once,
// { "click": { "text": "Order again", "index": 0 } }. Each step starts at its path.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { renderPage } from "./screens-page.mjs";
import { openChromium } from "./chromium.mjs";
import {
  hostedSettings,
  httpsAddress,
  readMember,
} from "./hosted-settings.mjs";

const usage =
  "Use --url with --steps and --out to take screenshots, or use --page with --out to make a page.";
const fileName = /^\d{2,}-[a-z0-9][a-z0-9-]*\.png$/;
const results = ["Passed", "Not passed yet"];

async function readJson(path, description) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    throw Error(
      "Could not read " +
        description +
        ". Check the path and the JSON, then try again.",
    );
  }
}

function text(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function screenshotTarget(address) {
  const url = URL.parse(address);
  if (
    url &&
    ["http:", "https:"].includes(url.protocol) &&
    ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname) &&
    !url.username &&
    !url.password
  )
    return { url, target: "local" };
  const origin = httpsAddress(address);
  const settings = hostedSettings();
  for (const target of ["production", "staging"]) {
    if (
      [
        settings[target]?.address,
        settings[target]?.domain && "https://" + settings[target].domain,
      ].some((value) => value && httpsAddress(value) === origin)
    )
      return { url, target };
  }
  throw Error("Use an address saved in hosted.json or the local app address.");
}

function visibleText(page, name) {
  return page.getByText(name, { exact: true }).filter({ visible: true });
}

async function act(page, action, masks) {
  if (!action || Object.keys(action).length !== 1) {
    throw Error("Use one action at a time in the steps file.");
  }
  try {
    if (text(action.click)) {
      await visibleText(page, action.click).click();
    } else if (
      text(action.click?.text) &&
      Number.isInteger(action.click.index) &&
      action.click.index >= 0
    ) {
      await visibleText(page, action.click.text)
        .nth(action.click.index)
        .click();
    } else if (
      text(action.fill?.label) &&
      typeof action.fill.value === "string"
    ) {
      await page
        .getByLabel(action.fill.label, { exact: true })
        .fill(action.fill.value);
    } else if (text(action.press)) {
      await page.keyboard.press(action.press);
    } else if (text(action.scrollTo)) {
      await visibleText(page, action.scrollTo)
        .first()
        .evaluate((element) => element.scrollIntoView({ block: "center" }));
    } else if (text(action.waitFor)) {
      await visibleText(page, action.waitFor).first().waitFor();
    } else if (text(action.mask)) {
      masks.push(
        page.getByLabel(action.mask, { exact: true }),
        visibleText(page, action.mask),
      );
    } else {
      throw Error();
    }
  } catch {
    throw Error("Could not complete an action. Check the step and try again.");
  }
}

async function signIn(page, url, reviewer) {
  try {
    await page.goto(url.href);
    if (new URL(page.url()).origin !== url.origin) throw Error();
    await page
      .getByLabel("Email address", { exact: true })
      .fill(reviewer.email);
    await page.getByLabel("Password", { exact: true }).fill(reviewer.password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.getByRole("button", { name: "Sign out", exact: true }).waitFor();
  } catch {
    throw Error(
      "The test member could not sign in. Check that the app and test account are ready.",
    );
  }
}

async function captureScreens(address, stepsPath, out, member) {
  const { url, target } = screenshotTarget(address);
  const steps = await readJson(stepsPath, "the steps file");
  if (!Array.isArray(steps) || steps.length === 0) {
    throw Error("List at least one step in steps.json.");
  }
  if (member && member !== "b")
    throw Error("Use --member b for the second member.");
  const signedInSteps = steps.some((step) => step?.signedOut !== true);
  if (target === "production" && signedInSteps) {
    console.log("The founder takes the signed-in shots on the live app.");
  }
  const eligible = steps.filter(
    (step) => target !== "production" || step?.signedOut === true,
  ).length;
  if (!eligible) {
    console.log("Saved 0 of 0 screenshots");
    return;
  }
  const reviewer =
    target !== "production" && signedInSteps
      ? readMember(target, member ?? "a")
      : null;

  const browser = await openChromium("take screenshots");
  const screens = [];
  try {
    const newPage = async () => {
      const page = await browser.newPage({
        viewport: { width: 1280, height: 800 },
      });
      page.setDefaultTimeout(8000);
      page.setDefaultNavigationTimeout(15_000);
      return page;
    };
    const signedIn = reviewer ? await newPage() : null;
    if (signedIn) await signIn(signedIn, url, reviewer);
    await mkdir(out, { recursive: true });

    for (const [index, step] of steps.entries()) {
      const number = String(index + 1).padStart(2, "0");
      const name = step?.name;
      if (target === "production" && step?.signedOut !== true) continue;
      let page;
      try {
        page = step?.signedOut === true ? await newPage() : signedIn;
        if (
          !text(name) ||
          !/^[a-z0-9][a-z0-9-]*$/.test(name) ||
          !text(step.path) ||
          !step.path.startsWith("/") ||
          !text(step.caption) ||
          !Array.isArray(step.actions)
        ) {
          throw Error(
            "Check the name, path, actions and caption in steps.json.",
          );
        }
        const target = URL.parse(step.path, url);
        if (
          !target ||
          target.origin !== url.origin ||
          target.username ||
          target.password
        ) {
          throw Error("Use a path on this app.");
        }
        if (page.url() !== target.href) {
          try {
            const response = await page.goto(target.href);
            if (!response?.ok()) throw Error();
          } catch {
            throw Error("The page did not open. Check the path in steps.json.");
          }
        }
        const masks = [];
        for (const action of step.actions) await act(page, action, masks);
        for (let i = 0; i < masks.length; i += 2) {
          if (!(await masks[i].count()) && !(await masks[i + 1].count())) {
            throw Error(
              "Could not find something marked to be covered in the shot.",
            );
          }
        }
        if (new URL(page.url()).origin !== url.origin) {
          throw Error("This step left the app.");
        }

        const file = number + "-" + name + ".png";
        try {
          await page.screenshot({
            path: join(out, file),
            animations: "disabled",
            mask: masks,
            maskColor: "#737373",
          });
        } catch {
          throw Error(
            "The picture could not be saved. Check the output folder.",
          );
        }
        screens.push({ file, name, caption: step.caption, path: step.path });
      } catch (error) {
        console.error(
          "Could not capture step " +
            number +
            ". " +
            (error.constructor === Error && !error.code
              ? error.message
              : "Check the step and try again."),
        );
        process.exitCode = 1;
      } finally {
        if (page && page !== signedIn) await page.close();
      }
    }
    await writeFile(
      join(out, "screens.json"),
      JSON.stringify(screens, null, 2) + "\n",
    );
    console.log("Saved " + screens.length + " of " + eligible + " screenshots");
  } finally {
    await browser.close();
  }
}

async function embeddedFonts(theme) {
  const families = [theme.displayFont, theme.bodyFont]
    .flatMap((stack) => stack.split(","))
    .map((family) =>
      family
        .trim()
        .replace(/^["']|["']$/g, "")
        .toLowerCase(),
    );
  const css = await readFile(
    new URL("../apps/web/src/styles.css", import.meta.url),
    "utf8",
  );
  const faces = await Promise.all(
    [...css.matchAll(/@font-face\s*\{[^}]*\}/g)].map(async ([face]) => {
      const family = face.match(/font-family:\s*["']?([^;"']+)/i)?.[1];
      if (!families.includes(family?.trim().toLowerCase())) return "";
      const localFont = face.match(/url\(["']?(\/[\w./-]+\.woff2)["']?\)/);
      if (!localFont) return "";
      const font = await readFile(
        new URL("../apps/web/public" + localFont[1], import.meta.url),
      );
      return face.replace(
        localFont[0],
        'url("data:font/woff2;base64,' + font.toString("base64") + '")',
      );
    }),
  );
  return faces.join("\n");
}

async function buildPage(pagePath, out) {
  const page = await readJson(pagePath, "the page file");
  const folders = Array.isArray(page?.screens) ? page.screens : [page?.screens];
  const sections = page?.sections === undefined ? [] : page.sections;
  if (
    !page ||
    ![page.title, page.sentence, page.doneTest].every(text) ||
    !folders.length ||
    !folders.every(text) ||
    !Array.isArray(sections) ||
    !sections.every(
      (section) =>
        text(section?.title) &&
        Array.isArray(section.lines) &&
        section.lines.every(text),
    ) ||
    !results.includes(page.result) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(page.date) ||
    !Array.isArray(page.checks) ||
    !page.checks.every(
      (check) => text(check?.name) && results.includes(check.result),
    ) ||
    !Array.isArray(page.learnt) ||
    !page.learnt.every(text)
  ) {
    throw Error(
      "Check the fields in page.json. Use docs/epics/example/page.json as a guide.",
    );
  }
  if (page.address !== undefined) {
    try {
      httpsAddress(page.address);
    } catch {
      throw Error(
        "Use the staging or live address the screenshots came from as the address in page.json, starting https:// with no page path.",
      );
    }
  }

  const maxBytes = 10_000_000;
  let imageBytes = 0;
  const tooLarge = () =>
    Error(
      "The page would be 10 MB or more. Use smaller screenshots and try again.",
    );
  const captures = [];
  for (const path of folders) {
    const folder = resolve(path);
    const screens = await readJson(
      join(folder, "screens.json"),
      "the screenshot list",
    );
    if (
      !Array.isArray(screens) ||
      !screens.every(
        (screen) =>
          fileName.test(screen?.file) &&
          text(screen.name) &&
          text(screen.caption),
      )
    ) {
      throw Error("Check screens.json or take the screenshots again.");
    }
    for (const { file, name, caption } of screens) {
      const png = await readFile(join(folder, file)).catch(() => {
        throw Error("Could not find " + file + ". Take the screenshots again.");
      });
      imageBytes += Math.ceil(png.length / 3) * 4;
      if (imageBytes >= maxBytes) throw tooLarge();
      captures.push({ name, caption, png });
    }
  }
  const { brand } = await import("../apps/web/src/brand.ts");
  const fileWeek = /^week-(\d+)\.html$/i.exec(basename(out))?.[1];
  const week =
    fileWeek ??
    (Number.isSafeInteger(page.week) && page.week >= 0
      ? String(page.week)
      : undefined);
  const html = await renderPage({
    page,
    sections,
    captures,
    brand,
    fonts: await embeddedFonts(brand.theme),
    week,
  });
  if (Buffer.byteLength(html) >= maxBytes) throw tooLarge();
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, html);
  console.log("Saved the journey page.");
}

try {
  let options;
  try {
    ({ values: options } = parseArgs({
      options: {
        url: { type: "string" },
        steps: { type: "string" },
        member: { type: "string" },
        page: { type: "string" },
        out: { type: "string" },
      },
    }));
  } catch {
    throw Error(usage);
  }
  if (
    options.page &&
    options.out &&
    !options.url &&
    !options.steps &&
    !options.member
  ) {
    await buildPage(options.page, options.out);
  } else if (options.url && options.steps && options.out && !options.page) {
    await captureScreens(
      options.url,
      options.steps,
      options.out,
      options.member,
    );
  } else {
    throw Error(usage);
  }
} catch (error) {
  console.error(
    error.constructor === Error && !error.code
      ? error.message
      : "Could not finish saving the evidence. Check the output path and try again.",
  );
  process.exitCode = 1;
}
