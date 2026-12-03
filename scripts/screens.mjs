// steps.json is an array of { "name": "home", "path": "/", "actions": [], "caption": "Home" }.
// Actions are { "click": "Open" }, { "fill": { "label": "Your name", "value": "Sam" } },
// { "press": "Enter" } or { "waitFor": "Saved" }. Each step starts at its path.

import { spawnSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { pnpmCommand } from "./local-tools.mjs";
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
      text(action.fill?.label) &&
      typeof action.fill.value === "string"
    ) {
      await page
        .getByLabel(action.fill.label, { exact: true })
        .fill(action.fill.value);
    } else if (text(action.press)) {
      await page.keyboard.press(action.press);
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

async function openChromium() {
  const playwright = await import("@playwright/test").catch(() => {
    throw Error("Start the app first to install the tools for screenshots.");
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

  console.log("Installing Chromium so this app can take screenshots.");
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

  const browser = await openChromium();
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

function escapeHtml(value) {
  return value.replaceAll("—", "-").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

async function embeddedFonts() {
  const css = await readFile(
    new URL("../apps/web/src/styles.css", import.meta.url),
    "utf8",
  );
  const faces = await Promise.all(
    [...css.matchAll(/@font-face\s*\{[^}]*\}/g)].map(async ([face]) => {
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

  const maxBytes = 10_000_000;
  let imageBytes = 0;
  const tooLarge = () =>
    Error(
      "The page would be 10 MB or more. Use smaller screenshots and try again.",
    );
  const figures = [];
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
      figures.push(
        '<figure><img src="data:image/png;base64,' +
          png.toString("base64") +
          '" alt="' +
          escapeHtml(name.replaceAll("-", " ")) +
          '"><figcaption>' +
          escapeHtml(caption) +
          "</figcaption></figure>",
      );
    }
  }
  const { brand } = await import("../apps/web/src/brand.ts");
  const theme = Object.entries(brand.theme)
    .map(([name, value]) => {
      const property = name.replace(
        /[A-Z]/g,
        (letter) => "-" + letter.toLowerCase(),
      );
      return "--" + property + ":" + value.replaceAll("<", "\\3c ") + ";";
    })
    .join("");
  const checks = page.checks.map(
    ({ name, result }) =>
      "<li>" +
      escapeHtml(name) +
      " <strong>" +
      escapeHtml(result) +
      "</strong></li>",
  );
  const learnt = page.learnt.map((item) => "<li>" + escapeHtml(item) + "</li>");

  const extraSections = sections.map(
    ({ title, lines }) =>
      '<section class="details"><h2>' +
      escapeHtml(title) +
      "</h2>" +
      lines.map((line) => "<p>" + escapeHtml(line) + "</p>").join("") +
      "</section>",
  );

  const html = `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'">
  <title>${escapeHtml(page.title)}</title>
  <style>
    ${await embeddedFonts()}
    :root { ${theme} }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--canvas); color: var(--text); font: 1rem/1.6 var(--body-font); overflow-wrap: anywhere; }
    main { width: min(100% - 2rem, 72rem); margin: 0 auto; padding: 2rem 0 4rem; }
    header { background: var(--chrome); border-top: 4px solid var(--accent); border-radius: 18px; padding: clamp(1.25rem, 4vw, 3rem); }
    section { margin-top: 2rem; }
    h1, h2 { font-family: var(--display-font); font-weight: 550; line-height: 1.15; margin: 0 0 0.75rem; }
    h1 { font-size: clamp(2rem, 5vw, 3.5rem); }
    h2 { font-size: 1.6rem; }
    p { margin: 0 0 0.75rem; }
    header p { color: var(--muted); margin: 0; }
    figure, .details { background: var(--surface); border: 1px solid var(--line); border-radius: 18px; margin: 0 0 1rem; overflow: hidden; }
    img { display: block; width: 100%; height: auto; }
    figcaption, .details { padding: clamp(1rem, 3vw, 1.5rem); }
    figcaption { border-top: 1px solid var(--line); }
    ul { margin: 0; padding-left: 1.4rem; }
    li + li { margin-top: 0.5rem; }
    strong { color: var(--accent-ink); }
    time { color: var(--muted); }
  </style>
</head>
<body>
  <main>
    <header><h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.sentence)}</p></header>
    <section><h2>The journey</h2>${figures.join("\n")}</section>
    ${extraSections.join("\n")}
    <section class="details"><h2>Done test</h2><p>${escapeHtml(page.doneTest)}</p>
      <strong>${escapeHtml(page.result)}</strong> <time datetime="${page.date}">${page.date}</time>
    </section>
    <section class="details"><h2>Checks</h2><ul>${checks.join("\n")}</ul></section>
    <section class="details"><h2>What I learnt</h2><ul>${learnt.join("\n")}</ul></section>
  </main>
</body>
</html>
`;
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
