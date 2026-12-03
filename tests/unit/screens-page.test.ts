import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

it("renders folders in order and escapes section text before the done test", () => {
  mkdirSync(".local", { recursive: true, mode: 0o700 });
  const dir = mkdtempSync(".local/screens-page-");
  try {
    const example = JSON.parse(
      readFileSync("docs/epics/example/page-sections.json", "utf8"),
    );
    const first = join(dir, "first");
    const second = join(dir, "second");
    for (const [folder, caption] of [
      [first, "Member A & account"],
      [second, "Member B <account>"],
    ]) {
      mkdirSync(folder);
      writeFileSync(
        join(folder, "screens.json"),
        JSON.stringify([{ file: "01-account.png", name: "account", caption }]),
      );
      writeFileSync(
        join(folder, "01-account.png"),
        Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAIAAAUAAen63NgAAAAASUVORK5CYII=",
          "base64",
        ),
      );
    }
    const page = join(dir, "page.json");
    const out = join(dir, "page.html");
    writeFileSync(
      page,
      JSON.stringify({
        ...example,
        screens: [first, second],
        sections: [
          {
            title: "Inside <your app>",
            lines: ["One & two", "<script>check()</script>"],
          },
          { title: "Next steps", lines: ["Check again."] },
        ],
      }),
    );
    const result = spawnSync(
      process.execPath,
      ["scripts/screens.mjs", "--page", page, "--out", out],
      {
        encoding: "utf8",
        timeout: 5000,
      },
    );
    expect(result.status, result.stderr).toBe(0);
    const html = readFileSync(out, "utf8");
    expect(html.match(/<figure>/g)).toHaveLength(2);
    const fragments = [
      "Member A &amp; account</figcaption>",
      "Member B &lt;account&gt;</figcaption>",
      "<h2>Inside &lt;your app&gt;</h2><p>One &amp; two</p><p>&lt;script&gt;check()&lt;/script&gt;</p>",
      "<h2>Next steps</h2><p>Check again.</p>",
      "<h2>Done test</h2>",
    ];
    let end = 0;
    for (const fragment of fragments) {
      const index = html.indexOf(fragment);
      expect(index).toBeGreaterThan(end);
      end = index + fragment.length;
    }
    expect(html).not.toContain("<script>check()</script>");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
