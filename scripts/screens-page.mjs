import { readFile } from "node:fs/promises";
import { extname } from "node:path";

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

async function publicImage(path) {
  if (!path?.startsWith("/") || path.startsWith("//")) return "";
  const root = new URL("../apps/web/public/", import.meta.url);
  const url = new URL("." + path, root);
  const mime = {
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".webp": "image/webp",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".avif": "image/avif",
  }[extname(url.pathname).toLowerCase()];
  if (!mime || !url.href.startsWith(root.href)) return "";
  const data = await readFile(url).catch(() => null);
  return data ? `data:${mime};base64,${data.toString("base64")}` : "";
}

function badge(result) {
  const passed = result === "Passed";
  return `<span class="badge ${passed ? "pass" : "pending"}"><span aria-hidden="true">${passed ? "✓" : "○"}</span>${escapeHtml(result)}</span>`;
}

function addressBar(address) {
  if (!address) return "";
  return `<div class="bar"><span class="dots" aria-hidden="true"><span></span><span></span><span></span></span><span class="address">${escapeHtml(address)}</span></div>`;
}

function captureCard(address) {
  return ({ name, caption, png }, index) => {
    const alt = escapeHtml(name.replaceAll("-", " "));
    const src = "data:image/png;base64," + png.toString("base64");
    let image = `<img src="${src}" alt="${alt}">`;
    if (index === 0) {
      // Define the first capture once. The hero uses the same pixels as step one.
      const width = png.readUInt32BE(16);
      const height = png.readUInt32BE(20);
      image = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${alt}"><svg id="first-screen" viewBox="0 0 ${width} ${height}"><image href="${src}" width="${width}" height="${height}"/></svg></svg>`;
    }
    return `<li><figure><div class="frame">${addressBar(address)}${image}</div><figcaption>${escapeHtml(caption)}</figcaption></figure></li>`;
  };
}

function browser({ name, png }, address) {
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  return `<figure class="picture browser">${addressBar(address)}<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(name.replaceAll("-", " "))}"><use href="#first-screen" width="${width}" height="${height}"/></svg></figure>`;
}

function environments(page, week, address) {
  // page.json can set environments.local, .staging and .live to display text,
  // and environments.current to the key for the highlighted step. Setting
  // environments draws this picture even when the page has screenshots.
  // The highlighted step shows page.json's address when it has no text of its own.
  const states = page.environments ?? {};
  const steps = [
    ["local", "My computer", "localhost"],
    ["staging", "Staging, private", "Waits for your accounts"],
    ["live", "Live", "Week 21"],
  ];
  const current = steps.some(([key]) => key === states.current)
    ? states.current
    : week >= 21
      ? "live"
      : week >= 19
        ? "staging"
        : "local";
  const currentIndex = steps.findIndex(([key]) => key === current);
  const rows = steps.map(([key, title, fallback], index) => {
    const state =
      (typeof states[key] === "string" && states[key].trim()) ||
      (key === current && address) ||
      fallback;
    const place =
      index === currentIndex ? "current" : index > currentIndex ? "later" : "";
    return `<li${place ? ` class="${place}"` : ""}><div class="environment-box"${place === "current" ? ' aria-current="step"' : ""}><strong>${title}</strong><span>${escapeHtml(state)}</span></div><span class="data-tag">Own data</span></li>`;
  });
  return `<figure class="picture environments" aria-label="What runs where"><ol>${rows.join("")}</ol></figure>`;
}

function workbench(mark) {
  return `<figure class="picture" role="img" aria-label="The first step on a laptop beside a test checklist">
    <svg viewBox="0 0 544 340" aria-hidden="true">
      <rect width="544" height="340" fill="var(--surface)"/>
      <path d="M0 255h544v85H0z" fill="var(--accent-soft)"/>
      <g stroke="var(--ink)" stroke-width="2" stroke-linejoin="round">
        <path d="M0 255h544" fill="none"/>
        <ellipse cx="243" cy="307" rx="226" ry="7" stroke="none" fill="var(--hairline)"/>
        <rect x="38" y="33" width="394" height="259" rx="12" fill="var(--brand)"/>
        <rect x="47" y="45" width="376" height="236" rx="2" fill="var(--card)"/>
        <use href="#first-screen" x="48" y="46" width="374" height="234"/>
        <path d="M38 292h394l24 7c-2 5-9 7-16 7H30c-7 0-13-2-15-7z" fill="var(--card)"/>
        <path d="M196 292h77l-5 5h-66z" fill="var(--surface)"/>
      </g>
      <g transform="translate(440 155) rotate(7 42 70)">
        <rect x="0" y="5" width="81" height="139" rx="6" fill="var(--accent-soft)" stroke="var(--ink)" stroke-width="2"/>
        <rect width="81" height="139" rx="6" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/>
        <rect x="24" y="-4" width="33" height="10" rx="4" fill="var(--accent)" stroke="var(--ink)" stroke-width="2"/>
        ${mark}
        <g fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="m13 78 3 3 6-7m-9 21 3 3 6-7m-9 21 3 3 6-7"/>
          <path d="M30 78h36m-36 17h30m-30 17h34"/>
        </g>
      </g>
    </svg>
  </figure>`;
}

export async function renderPage({
  page,
  sections,
  captures,
  brand,
  fonts,
  week,
}) {
  const logo = await publicImage(brand.logoUrl);
  const business = escapeHtml(brand.name);
  const initial = escapeHtml([...brand.name.trim()][0] || "");
  const headerMark = logo
    ? `<img class="mark" src="${logo}" alt="${brand.logoIncludesName ? business : ""}">`
    : "";
  const sceneMark = logo
    ? `<image href="${logo}" x="17" y="15" width="47" height="47"/>`
    : `<rect x="17" y="15" width="47" height="47" rx="8" fill="var(--brand)"/><text x="40.5" y="49" text-anchor="middle" fill="var(--on-brand)" style="font:600 32px var(--display)">${initial}</text>`;
  // page.json "address" is where the screenshots were taken (staging or live).
  // It shows in an address bar above each picture. buildPage checks it first.
  const address = page.address ? new URL(page.address).host : "";
  // A founder can supply a photo from the app's public folder, e.g. /brand/workshop.jpg.
  const photo =
    typeof page.photo === "string" && (await publicImage(page.photo));
  const picture = photo
    ? `<figure class="picture"><img src="${photo}" alt="${escapeHtml(typeof page.photoAlt === "string" ? page.photoAlt : brand.name)}"></figure>`
    : captures.length && !page.environments
      ? address
        ? browser(captures[0], address)
        : workbench(sceneMark)
      : environments(page, week, address);
  const theme = Object.fromEntries(
    Object.entries(brand.theme).map(([key, value]) => [
      key,
      value.replaceAll("<", "\\3c "),
    ]),
  );
  const date = new Date(page.date + "T12:00:00Z");
  const dateText = Number.isNaN(date.valueOf())
    ? page.date
    : date.toLocaleDateString("en-GB", {
        dateStyle: "full",
        timeZone: "UTC",
      });
  const time = `<time datetime="${page.date}">${dateText}</time>`;
  const extraSections = sections.map(
    ({ title, lines }) =>
      `<section class="details"><h2>${escapeHtml(title)}</h2>${lines.map((line) => "<p>" + escapeHtml(line) + "</p>").join("")}</section>`,
  );
  const css = await readFile(
    new URL("./screens-page.css", import.meta.url),
    "utf8",
  );

  return `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'">
  <title>${escapeHtml(page.title)}</title>
  <style>
    :root {
      --paper: ${theme.canvas}; /* page background */
      --card: ${theme.surface}; /* cards */
      --ink: ${theme.text}; /* text */
      --muted: ${theme.muted}; /* small text */
      --heading: ${theme.heading ?? theme.accentInk}; /* headings */
      --brand: ${theme.accent}; /* main button and strong blocks */
      --on-brand: ${theme.accentText}; /* text on the brand colour */
      --accent: ${theme.highlight ?? theme.chrome}; /* small fills only */
      --display: ${theme.displayFont}; /* heading font */
      --body: ${theme.bodyFont}; /* body font */
      --r-card: ${theme.radius ?? "18px"}; /* card corners */
      --r-ctl: ${theme.controlRadius ?? "9px"}; /* control corners */
      /* Made from the colours above: leave as they are */
      --surface: color-mix(in srgb, var(--brand) 6%, var(--paper));
      --accent-soft: color-mix(in srgb, var(--accent) 24%, var(--card));
      --hairline: color-mix(in srgb, var(--ink) 13%, transparent);
      --field: color-mix(in srgb, var(--ink) 45%, var(--paper));
      --focus: var(--brand);
    }
    ${fonts}
    ${css}
  </style>
</head>
<body>
  <div class="page">
    <header>
      <div class="wordmark">${headerMark}${logo && brand.logoIncludesName ? "" : business}</div>
      <div class="dateline">${week ? `<strong>Week ${week}</strong>` : ""}${time}</div>
    </header>
    <main>
      <section class="hero">
        <div><h1>${escapeHtml(page.title)}</h1><p class="lead">${escapeHtml(page.sentence)}</p></div>
        ${picture}
      </section>
      ${captures.length ? `<section><h2>The journey</h2><ol class="journey">${captures.map(captureCard(address)).join("\n")}</ol></section>` : ""}
      ${extraSections.join("\n")}
      <section><h2>Done test</h2><div class="done"><blockquote>${escapeHtml(page.doneTest)}</blockquote><div class="result">${badge(page.result)}${time}</div></div></section>
      ${page.checks.length ? `<section><h2>Checks</h2><ul class="checks">${page.checks.map(({ name, result }) => `<li><span>${escapeHtml(name)}</span>${badge(result)}</li>`).join("\n")}</ul></section>` : ""}
      ${page.learnt.length ? `<section><h2>What I learnt</h2><ol class="learnt">${page.learnt.map((item) => `<li>${escapeHtml(item)}</li>`).join("\n")}</ol></section>` : ""}
    </main>
  </div>
</body>
</html>
`;
}
