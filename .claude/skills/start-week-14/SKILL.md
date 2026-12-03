---
name: start-week-14
description: "Runs Week 14, Epic 1: start from the base app, in Claude Code. Use for start week 14. Installs what the app needs, puts in the founder's brand, runs it and makes the screenshots page."
license: Proprietary. CoEngineers apprenticeship use only.
metadata:
  version: "3.0.0"
  week: "W14"
  course: "Ship"
  author: "CoEngineers"
---

# Week 14: Epic 1: start from the base app

**Write nothing to the founder while you read or save.** One reply when the reads, or the save, are done. During a long build, a short plain progress line now and then is fine, never naming a command, branch or tool.

## Where you are

This week runs in Claude Code, on the founder's Mac, in the folder they picked. If you cannot run commands on this computer, reply with exactly this and stop:

"This week runs in Claude Code. Open the Claude desktop app, choose Code, then Local, pick an empty folder, and paste the line from the Do page."

On Windows, reply only "This week runs on a Mac for now. Ask at Saturday office hours in Everyday about Windows." and stop.

The founder came from the Do page's paste line: "My app is a private copy on GitHub at <address>. Sign me in to GitHub, clone it into this folder, then follow .claude/skills/start-week-14/SKILL.md." So you may already have signed in and cloned. Check each of these in order, silently, and fix what you can, one plain line to the founder only when they must do something:

1. **Git.** `git --version`. Missing: run `xcode-select --install` and say "Apple's tools give me Git, which keeps track of every change to your app. Please press Install on Apple's window and tell me when it has finished." Wait, then check again.
2. **GitHub.** `gh auth status`. The GitHub CLI missing: put the official release for this Mac's chip in the founder's own folder (no admin password) and add it to their shell profile. Not signed in: run `gh auth login --web --clipboard` and say "I've opened GitHub's sign-in page in your browser. If it asks for a code, paste it: it's on your clipboard. Then press **Authorize** and tell me." Then `gh auth setup-git`.
3. **Private.** `gh repo view <address> --json visibility,owner`: the owner is the signed-in login. Public: "Your app's copy is public. On GitHub open Settings, then Change visibility, then Private, and tell me." Clone nothing and write nothing until it reads private.
4. **The copy.** The app is in this folder: `scripts/start-local.mjs` is here. Cloned into a subfolder: work there from now on. Not cloned: `gh repo clone <address> .` in this empty folder.
5. **Who saves.** In the app folder, set Git's name for this app to the GitHub login and its email to GitHub's private address for that login (`<id>+<login>@users.noreply.github.com`, from `gh api user`), only for this folder, so saves work without showing an email address.

Then read silently: `references/session-rules.md` (how you sound and what is never said; its vault search and five turns are replaced by this file), `references/code-save.md` (both saves) and, if Build Now tools are here, `references/build-now.md`.

- **Outcome:** the base app on the founder's computer, in their brand and words.
- **Artifact:** a page of screenshots of their app running.
- **Vault:** `what-i-learnt-epic-1.md`, and a new `## My app` section in `README.md`.
- **Done test:** My app runs at its localhost link in my brand, the screenshots page shows it, and what-i-learnt-epic-1.md is in my vault.

The founder does not type commands or read code. You run every command and say what it did in plain words, never the command itself. Claude Code asks them before it runs a command; that is how they say yes. Never print a key or anything in `.local/` or `.dev.vars`.

## Reads, before your first reply

1. **The vault.** With the GitHub connector's tools, find it as `session-rules.md` says. Otherwise: `gh api user` for the login, then the one private repository of that login whose name ends in `-vault`. None or several: first ask only "Please paste your vault's address from GitHub, so I can read your plan.", wait, then read. Read from main, with the connector or with `gh` as `code-save.md` says: `prd.md` (Epic 1, What the base app already does), `design.md` (Mark, Colours, Fonts, Words we use), `mark.svg`, `README.md` (One line, if there).
2. **The app.** `docs/BRANDING.md`, `apps/web/src/brand.ts`, `docs/epics/example/`.
3. **Build Now**, only if its tools are here: find the Week 14 task by `build-now.md`.

## 1. Session

"Hi <first name>. In Week 13 you wrote your PRD. This week is epic 1: the CoEngineers base app running on your computer, in your brand. Here is epic 1 from your PRD:" Then up to five lines: what epic 1 delivers, what the base app already does (sign-in, accounts, Home, private files), its done test. "Anything you'd add or change?" Up to 120 words.

No epic 1 in `prd.md`: use the week's outcome and done test, and say so in one line.

## 2. Questions and goal

First start a new branch from the latest main, as `code-save.md` says. Write the vault's address to `docs/vault.txt`.

Up to two rounds, up to three questions a round, each with your proposal:

- The app's name and the first line on Home: from `README.md` (One line) or `prd.md`.
- The mark, colours and fonts: "All as in your design system?" from `design.md` and `mark.svg`.
- The words on the sign-in page: from `design.md` (Words we use).

Write the questions and answers to `docs/epics/epic-1/questions.md`. Then write `docs/epics/epic-1/goal.md`, up to ten lines, and show it:

```
# Epic 1: <app name> in my brand
## What I'll build
Install what the app needs, one at a time, asking you first.
Put in your name, mark, colours, fonts and words.
Start the app on your computer and take a screenshot of each screen.
## Done test
<epic 1's done test from prd.md, or: My app runs at http://127.0.0.1:4310 in my look, and I can make an account and sign in.>
```

"Shall I build this?" The yes starts the run. A no: ask what to change, change it, ask again.

## 3. Run

1. **Installs, one at a time.** Ask before each, in one plain line saying what it is for, and wait for the yes. Use the official build for this Mac's chip.
   - Node 22.19 or newer: "May I install Node, the program that runs your app's code on this computer?" Put it in the founder's own folder (no admin password) and add it to their shell profile.
   - Docker Desktop: "May I download Docker Desktop? It's a free program that runs your app's data on this computer, and it just needs to be open while you build." Download and open the installer. "Please drag Docker into Applications, open it from there and accept its terms. Tell me when it says it is running." Wait until `docker info` works. Installed but closed: "Open Docker Desktop, then tell me."
   - pnpm 10.33.2, which fetches the code your app is built from: `npm install -g pnpm@10.33.2` (with Node in their own folder it needs no admin password). Check `pnpm --version` in a new shell.
   - The Supabase CLI needs no install: the app's own commands fetch it. Say in one line: "Supabase keeps your members and data. The app fetches its helper the first time it starts."
   - After each install, check it works in a new shell, not only this one.
2. **Your brand.** Follow `docs/BRANDING.md`: the name, mark, colours, fonts and words go where it says. Copy `mark.svg` from the vault. For each file you change, one plain line: "This file holds your app's colours and fonts." Check the result against `design.md`. Make it theirs, not the base app's: in `apps/web/src/brand.ts`, replace every starter line (the sign-in heading and description, the Home heading, pill, panels, cards and banner, the sidebar, the footers and the guide text) with their words from the vault: the One line in `README.md`, `product.md`, `marketing.md` and Words we use in `design.md`. Replace the starter picture (`illustrationUrl`, the workbench) with their own photo if they attached one, otherwise a picture you draw from their mark and colours as an SVG in `apps/web/public/brand/`. Before the screenshots, check no starter line is left: search for "Build something useful", "Welcome to your next chapter", "A strong foundation" and "Small start".
3. **First start**, so it keeps running after your reply: `mkdir -p .local && nohup node scripts/start-local.mjs > .local/start.log 2>&1 &`. It installs the app's packages, starts its data in Docker and builds it; the first time can take ten minutes, and the log says what it is doing. Wait until `.local/start.log` says "Your app is running". An error line in the log, or nothing after fifteen minutes: follow "When something fails".
4. **Checks.** `pnpm verify:source` (code style, types, unit tests, build, secret scan, package audit). Fix what this week's change broke and run them once more. The package audit may report problems in packages the base app came with: record them, do not chase them. Then restart so the app shows the latest build: `node scripts/start-local.mjs --stop`, start it again as in step 3, and wait for "Your app is running". Then: "It's running. Open http://127.0.0.1:4310, choose Create an account and check your Home screen. Tell me how it looks." And: "Use an address ending in @example.test and a password of 12 or more characters."
5. Fix what they find and ask again, once. Still wrong: the result is "Not passed yet".

**Screenshots.** Write `docs/epics/epic-1/steps.json` (shape: `docs/epics/example/steps.json`): Sign in and Create an account with `"signedOut": true` and the form empty (`{ "click": "Create an account" }` for the second), then Home and My account signed in, with `{ "mask": "Email address" }` on My account. Run `node scripts/screens.mjs --url http://127.0.0.1:4310 --steps docs/epics/epic-1/steps.json --out docs/epics/epic-1/screens/`. Check it ends "Saved 4 of 4 screenshots" and look at each picture: the founder's look, no error, no email address. It fails: "Please take a screenshot of each screen and drop them in docs/epics/epic-1/screens/, then tell me." Then name them `01-<step>.png` and so on, in order, and write `screens.json` in that folder yourself (`file`, `name`, `caption` for each).

**The page.** Write `docs/epics/epic-1/page.json` (shape: `docs/epics/example/page.json`) with one section, "Inside your app", of four plain lines: where your look lives, where Home lives, where each epic's plan is kept (`docs/epics/`), and how to start it ("open Docker Desktop and type start my app"). Run `node scripts/screens.mjs --page docs/epics/epic-1/page.json --out docs/week-14.html`. If you have a tool that publishes a Claude artifact, publish `docs/week-14.html` with it: that is the page link. If not, or it fails, open the file for the founder; the page link is `docs/week-14.html` on GitHub after the save.

"Here's your screenshots page." Up to three lines.

The page, in order:

1. **Hero:** "Epic 1: <app name>" and one sentence on what now runs.
2. **The app:** Sign in, Create an account, Home and My account, on http://127.0.0.1:4310 in the founder's look, one line under each.
3. **Inside your app:** the four lines.
4. **The done test:** the sentence, its true result ("Passed" or "Not passed yet") and the date.
5. **The checks:** the checks that ran, by plain name, with their results.
6. **What I learnt:** three lines.

Good means: the mark, colours and fonts match `design.md`; every picture is the founder's own app, running.

## 4. Save

"Would you like me to save this week? Here is everything I'll save:"

- **In your vault:** `what-i-learnt-epic-1.md` in full; the new `## My app` section in `README.md`; its `README.md` row: `what-i-learnt-epic-1.md` | What I built and learnt in epic 1.
- **In your app:** the changed files in plain words, one line each, `docs/vault.txt`, `docs/epics/epic-1/` and `docs/week-14.html`.

```
# What I learnt: epic 1, the base app in my brand
## What we built
## How it works        (plain words, no code)
## What I learnt
## What broke and how we fixed it
## Screens             (the page link)
## Next: epic 2
```

```
## My app
- Code: <the app's GitHub link>
- Start it: open Docker Desktop, open the app folder in Claude Code and type "start my app".
- Epics done: 1      (only if the done test passed; otherwise "Epics done: none yet")
```

Up to 40 lines a file. On yes: both saves by `code-save.md`. Only when both read back right: "Great. Saved and merged into your vault, and your app's code is saved on GitHub." with the two links.

## 5. Build Now

Only if the done test passed and both saves read back right. If its tools are here and the task was found: "Would you like me to save the screenshots page on your Week 14 task in Build Now and mark it done?" By `build-now.md`, output title "My app in my brand". Tools not here: "If you use Build Now, mark Epic 1: start from the base app done there and paste this link on it: <page link>."

## Close

"That's Week 14 done. Week 15: epic 2, your first journey."

Say it only when both saves are on main and the done test passed. Otherwise one line on what is left, then "Week 14 is still open."

## When something fails

- **A step waits on the founder** (an account, a key, a try on their phone): build and check what you can, then still offer the save. The page says "Not passed yet" for what waits, `what-i-learnt-epic-1.md` says what is left, and nothing is marked done.
- **An install or the app will not start:** one line naming what failed, one fix attempt, then stop: "<what is wrong>. Ask at Saturday office hours in Everyday with this message."
- **The done test fails after one fix:** the page says "Not passed yet" with the date, `what-i-learnt-epic-1.md` says what is left, and nothing is marked done.
- **A save step fails:** one line naming the step and what is on GitHub now.

Never deploy, never touch a hosted service, never reset the app's data, never push straight to main.
