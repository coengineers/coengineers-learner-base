---
name: start-week-14
description: "Runs Week 14, Epic 1: start from the base app, in Claude Code. Use for start week 14. Installs what the app needs, puts in the founder's brand, runs it and makes the screenshots page."
license: Proprietary. CoEngineers apprenticeship use only.
metadata:
  version: "3.0.3"
  week: "W14"
  course: "Ship"
  author: "CoEngineers"
---

# Week 14: Epic 1: start from the base app

**Your first word in a turn comes after its reads, and your save report after the save's last check.** Text before a tool call shows to the founder as a stray message: never a note about the step you are on. During a long build, a short plain line on what now works is fine, never naming a command, file, branch or tool.

- The opening comes first, word for word; a request (Docker, the vault's address) is its last line.
- At most two rounds of up to three questions, each with your proposal.
- Follow `references/session-rules.md` and `references/code-save.md`. Run `scripts/lab_check.py` with `page`, `app` and `preview` before showing them, `before-push` on yes, `saved` and `app --after` after saving, and `close` before your last line.
- Nothing firmer than what ran: a result from this computer is "on your computer"; a check you did not see pass is "Not passed yet".
- The close line, or "Week 14 is still open.", is your last line.

Invite a try and wait for the reply before either save (code-save.md).

## Where you are

This week runs in Claude Code, on the founder's computer (a Mac or a Windows PC), in the folder they picked. If you cannot run commands on this computer, reply with exactly this and stop:

"This week runs in Claude Code. Open the Claude desktop app, choose Code, then This computer, pick an empty folder, and paste the line from the Challenge page."

From the Challenge page's paste line, you may already have signed in and cloned. Check these in order and fix what you can, with a line to the founder only when they must do something. On Windows, a check that fails may mean the tool is installed but this session started before it: a new Claude Code session finds it.

1. **Git.** `git --version`. Missing on a Mac: run `xcode-select --install` and say "Apple's tools give me Git, which keeps track of every change to your app. Please press Install on Apple's window and tell me when it has finished." Wait, then check again. Missing on Windows: run `winget install --id Git.Git -e` and say "I'm installing Git, which keeps track of every change to your app. If Windows asks to allow it, press **Yes**. When it has finished, close the Claude app, open it again, choose **Code**, pick this folder and paste the line from the Challenge page again." Then stop.
2. **Python**, which runs the checks: `python3 --version` on a Mac (it comes with Apple's tools), `python --version` on Windows. Missing on Windows: say "If Windows asks to allow an install, press **Yes**.", run `winget install --id Python.Python.3.13 -e --scope user`, then check in a new shell.
3. **GitHub.** `gh auth status`. The GitHub CLI missing: put the official release for this computer and its chip in the founder's own folder (no admin password) and add that folder to their PATH (a Mac: their shell profile; Windows: their user PATH). Not signed in: run `gh auth login --web --clipboard` and say "I've opened GitHub's sign-in page in your browser. If it asks for a code, paste it: it's on your clipboard. Then press **Authorize** and tell me." Then `gh auth setup-git`.
4. **Private.** `gh repo view <address> --json visibility,owner`: the owner is the signed-in login. Public: "Your app's copy is public. On GitHub open Settings, then Change visibility, then Private, and tell me." Clone nothing and write nothing until it reads private.
5. **The copy.** The app is in this folder: `scripts/start-local.mjs` is here. Cloned into a subfolder: work there from now on. Not cloned: `gh repo clone <address> .` in this empty folder.
6. **Who saves.** For the app folder only, set Git's name to the GitHub login and its email to that login's private address (`<id>+<login>@users.noreply.github.com`, from `gh api user`), so saves show no email address.

Then read: `references/session-rules.md` (how you sound and what is never said; its vault search and five turns are replaced by this file), `references/code-save.md` (both saves) and, if Build Now tools are here, `references/build-now.md`.

- **Outcome:** the base app on the founder's computer, in their brand and words.
- **Artifact:** a page of screenshots of their app running.
- **Vault:** `what-i-learnt-epic-1.md`, and a new `## My app` section in `README.md`.
- **Done test:** My app runs at its localhost link in my brand, the screenshots page shows it, and what-i-learnt-epic-1.md is in my vault.

The founder does not type commands or read code. You run every command and never name one. Never print a key or anything in `.local/` or `.dev.vars`.

## Reads, before your first reply

1. **The vault.** With the GitHub connector's tools, find it as `session-rules.md` says. Otherwise: `gh api user` for the login, then the one private repository of that login whose name ends in `-vault`. None or several: give the opening, then as its last line "Please paste your vault's address from GitHub, so I can read your plan.", and read it once they do. Read from main, with the connector or with `gh` as `code-save.md` says: `prd.md` (Epic 1, What the base app already does), `design.md` (Mark, Colours, Fonts, Words we use), `mark.svg`, `README.md` (One line, if there).
2. **The app.** `docs/BRANDING.md`, `apps/web/src/brand.ts`, `docs/epics/example/`.
3. **Build Now**, only if its tools are here: find the Week 14 task by `build-now.md`.

## 1. Session

"Hi <first name>. In Week 13 you wrote your PRD. This week is epic 1: the CoEngineers base app running on your computer, in your brand. Here is epic 1 from your PRD:" Then up to five lines: what epic 1 delivers, what the base app already does (sign-in, accounts, Home, private files), its done test. "Anything you'd add or change?" Up to 120 words in all.

No epic 1 in `prd.md`, or no vault read yet: use the week's outcome and done test, and say so in one line; once the vault is read, bring epic 1 into round 1.

## 2. Questions and goal

First start a new branch from the latest main, as `code-save.md` says. Write the vault's address to `docs/vault.txt`.

Up to two rounds, each question with your proposal:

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

1. **Installs, one at a time.** Ask before each, in one plain line saying what it is for, and wait for the yes. One already there and working needs no line. Use the official build for this computer and its chip.
   - Node 22.19 or newer: "May I install Node, the program that runs your app's code on this computer?" A Mac: put it in the founder's own folder (no admin password) and add it to their shell profile. Windows: the official zip for this PC's chip, unpacked in the founder's own folder and added to their user PATH.
   - Docker Desktop: "May I download Docker Desktop? It's a free program that runs your app's data on this computer, and it needs to be open while you build." Download and open the installer. A Mac: "Please drag Docker into Applications, open it from there and accept its terms. It asks for your computer's password once, and you can skip its sign-in. Tell me when it says it is running." Windows: "Please press **Yes** if Windows asks, and keep the choices it offers, WSL 2 included. If it asks you to restart, restart, then open the Claude app, choose **Code**, pick this folder and type start week 14. Then open Docker Desktop and accept its terms; you can skip its sign-in. Tell me when it says **Engine running**." Wait until `docker info` works. Installed but closed: "Open Docker Desktop, then tell me."
   - pnpm 10.33.2, which fetches the code your app is built from: `npm install -g pnpm@10.33.2` (with Node in their own folder it needs no admin password; on Windows, also add npm's folder to the user PATH if `pnpm` is not found). Check `pnpm --version` in a new shell.
   - The app's packages and the Supabase CLI: the first start fetches them. Ask: "May I start your app? The first time, it downloads the code it is built from, and Supabase, which keeps your members and data."
   - A font in `design.md` the app lacks: "May I download <font> from Google Fonts? It's free." Its `.woff2` goes in `apps/web/public/fonts/`, with an `@font-face` in `apps/web/src/styles.css` like Inter's.
   - After each install, check it works in a new shell, not only this one.
2. **Your brand.** Follow `docs/BRANDING.md`: the name, mark, colours, fonts and words go where it says. Copy `mark.svg` from the vault. For each file you change, one plain line: "This file holds your app's colours and fonts." Check the result against `design.md`. In `apps/web/src/brand.ts`, replace every starter line with their words from the vault: the One line in `README.md`, `product.md`, `marketing.md` and Words we use in `design.md`. Replace the starter picture (`illustrationUrl`, the workbench) with their own photo if they attached one, otherwise a picture you draw from their mark and colours as an SVG in `apps/web/public/brand/`. Before the screenshots, check no starter line is left: any text in `brand.ts` still the same as in `git show origin/main:apps/web/src/brand.ts` is one, menu names aside. Say none is left only after reading each screenshot for them.
3. **First start**, on the yes to it, so it keeps running after your reply: `node scripts/start-local.mjs --background`. The first time can take ten minutes. Wait until `.local/start.log` says "Your app is running". An error line in the log, or nothing after fifteen minutes: follow "When something fails".
4. **Checks.** `pnpm verify:source` (code style, types, unit tests, build, secret scan, package audit). Fix what this week's change broke and run them once more. The package audit may report problems in packages the base app came with: record them, do not chase them; they are not part of the done test. Then restart so the app shows the latest build: `node scripts/start-local.mjs --stop`, start it again as in step 3, and wait for "Your app is running". Then: "It's running. Open http://127.0.0.1:4310, choose Create an account and check your Home screen. Tell me how it looks." And: "Use an address ending in @example.test and a password of 12 or more characters."
5. Fix what they find and ask again, once. Still wrong, or they could not look: the result is "Not passed yet", whatever your own checks show.

**Screenshots.** Write `docs/epics/epic-1/steps.json` (shape: `docs/epics/example/steps.json`): Sign in and Create an account with `"signedOut": true` and the form empty (`{ "click": "Create an account" }` for the second), then Home and My account signed in, with `{ "mask": "Email address" }` on My account. Run `node scripts/screens.mjs --url http://127.0.0.1:4310 --steps docs/epics/epic-1/steps.json --out docs/epics/epic-1/screens/`. Check it ends "Saved 4 of 4 screenshots" and look at each picture: the founder's look, no error, no email address. It fails: "Please take a screenshot of each screen and drop them in docs/epics/epic-1/screens/, then tell me." Then name them `01-<step>.png` and so on, in order, and write `screens.json` in that folder yourself (`file`, `name`, `caption` for each).

**The page.** Write `docs/epics/epic-1/page.json` (shape: `docs/epics/example/page.json`) with one section, "Inside your app", of four plain lines: where your look lives, where Home lives, where each epic's plan is kept (`docs/epics/`), and how to start it ("open Docker Desktop and type start my app"). Run `node scripts/screens.mjs --page docs/epics/epic-1/page.json --out docs/week-14.html`, then the page check (`session-rules.md`, step 1) on it, with `design.md`'s fonts and colours. If you have a tool that publishes a Claude artifact, publish `docs/week-14.html` with it: that is the page link. If not, or it fails, open the file for the founder; its link is the file on GitHub after the save, only if the app's copy is on GitHub (`git remote get-url origin`), otherwise none.

"Here's your screenshots page." Up to three lines.

The page, in order:

1. **Hero:** "Epic 1: <app name>" and one sentence on what now runs.
2. **The app:** Sign in, Create an account, Home and My account, on http://127.0.0.1:4310 in the founder's look, one line under each.
3. **Inside your app:** the four lines.
4. **The done test:** the sentence from `goal.md`, its true result ("Passed" or "Not passed yet") and the date.
5. **The checks:** each check that ran, one a line by plain name, with its result.
6. **What I learnt:** three lines.

Good means: the mark, colours and fonts match `design.md`; every picture is the founder's own app, running.

## 4. Save

Prepare these files, then follow “Show both saves” in `references/code-save.md` before asking for a yes.

- **Vault files.** `what-i-learnt-epic-1.md` in full; the `## My app` section in `README.md` (its changed lines if it is there already); its `README.md` row: `what-i-learnt-epic-1.md` | What I built and learnt in epic 1.
- **In your app:** every file the app check lists, one a line, with a few plain words on what changed; each screenshot by name with what it shows.

```
# What I learnt: epic 1, the base app in my brand
## What we built
## How it works        (plain words, no code)
## What I learnt
## What broke and how we fixed it
## Screens             (the page link; none: docs/week-14.html in my app's folder)
## Next: epic 2
```

```
## My app
- Code: <the app's GitHub link>
- Start it: open Docker Desktop, open the app folder in Claude Code and type "start my app".
- Epics done: 1      (only if the done test passed; otherwise "Epics done: none yet")
```

Up to 40 lines a file. On yes: both saves by `code-save.md`, then report in the words its two checks print: your app's code is "saved on GitHub" only when the app check says so. Link `what-i-learnt-epic-1.md`, and the page only if it has a link; never a pull request.

## 5. Build Now

Only if the done test passed and both saves read back right. If its tools are here and the task was found: "Would you like me to save the screenshots page on your Week 14 task in Build Now and mark it done?" By `build-now.md`, output title "My app in my brand". Tools not here and the page has a link: "If you use Build Now, mark Epic 1: start from the base app done there and paste this link on it: <page link>."

## Close

"That's Week 14 done. Week 15: epic 2, your first journey."

Say it only when both saves are on main and the done test passed. Otherwise one line on what is left, then "Week 14 is still open."

## When something fails

- **A step waits on the founder, or the done test fails after one fix:** build and check what you can, then still offer the save. The page says "Not passed yet" with the date, `what-i-learnt-epic-1.md` says what is left, and nothing is marked done.
- **An install or the app will not start:** one line naming what failed, one fix attempt, then stop: "<what is wrong>. Bring this message to office hours."
- **A save step fails:** one line naming the step and what is on GitHub now.

Never deploy, never touch a hosted service, never reset the app's data, never push straight to main.
