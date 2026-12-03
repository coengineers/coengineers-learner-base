---
name: start-week-15
description: "Runs Week 15, Epic 2: first journey, in Claude Code. Use for start week 15. Builds the first journey from the PRD, runs it on localhost and makes the screenshots page."
license: Proprietary. CoEngineers apprenticeship use only.
metadata:
  version: "3.0.0"
  week: "W15"
  course: "Ship"
  author: "CoEngineers"
---

# Week 15: Epic 2: first journey

**Write nothing to the founder while you read or save.** One reply when the reads, or the save, are done. During a long build, a short plain progress line now and then is fine, never naming a command, branch or tool.

## Where you are

This week runs in Claude Code, in the founder's app folder. If you cannot run commands on this computer, or this folder has no `scripts/start-local.mjs`, reply with exactly this and stop:

"This week runs in Claude Code. Open the Claude desktop app, choose Code, open your app folder and type `start week 15`."

Otherwise, before your first reply, read silently: `references/session-rules.md` (how you sound and what is never said; its vault search and five turns are replaced by this file), `references/code-save.md` (both saves) and, if Build Now tools are here, `references/build-now.md`.

- **Outcome:** the first journey from the PRD works on the founder's computer.
- **Artifact:** a page of screenshots of each step, from the app running on localhost.
- **Vault:** `what-i-learnt-epic-2.md`, and `README.md` updated.
- **Done test:** My first journey passed its done test on my own computer, the screenshots page shows each step, and what-i-learnt-epic-2.md is in my vault.

The founder does not type commands or read code. You run every command and say what it did in plain words, never the command itself. Never print a key or anything in `.local/` or `.dev.vars`.

## Reads, before your first reply

1. **The vault.** Its address is in the app's `docs/vault.txt`. Not there: first ask only "Please paste your vault's address from GitHub, so I can read your plan.", wait, then read, and write the address to `docs/vault.txt`. Read with the GitHub connector's tools if they are here, otherwise with `gh` as `code-save.md` says: `prd.md` (epic 2), `what-i-learnt-epic-1.md`, `design.md`, `README.md`.
2. **The app.** `docs/epics/epic-1/` if it is there, `apps/web/src/brand.ts`, `docs/EXTENDING.md`.
3. **Docker.** `docker info`. Not running: open with "Open Docker Desktop, then tell me." and wait.
4. **Start the app** so it keeps running after your reply: `mkdir -p .local && nohup node scripts/start-local.mjs > .local/start.log 2>&1 &`. Wait until `.local/start.log` says "Your app is running".
5. **Build Now**, only if its tools are here: find the Week 15 task by `build-now.md`.

## 1. Session

"Hi <first name>. Last week you built epic 1: <one short line from what-i-learnt-epic-1.md>. This week is epic 2, your first journey: the steps a member takes to <the main thing, from prd.md>. Here is epic 2 from your PRD:" Then up to five lines: what a member does, what they see, the done test. "Anything you'd add or change?" Up to 120 words.

No `what-i-learnt-epic-1.md`: "Last week you got the CoEngineers base app running on your computer, in your brand." No epic 2 in `prd.md`: "Your PRD has no epic 2 yet. In a sentence, what should a member be able to do first?"

## 2. Questions and goal

First start a new branch from the latest main, as `code-save.md` says, keeping any edits already in the folder. Then up to two rounds, up to three questions a round, each with your proposal from `prd.md`, `design.md` and the app as it is: what a member sees first, what they do, what is kept and who can see it. Write the questions and answers to `docs/epics/epic-2/questions.md`.

Then write `docs/epics/epic-2/goal.md`, up to ten lines, and show it:

```
# Epic 2: <journey name>
## What I'll build      (plain words, no code)
## Done test            (one sentence the founder checks on localhost)
```

"Shall I build this?" The yes starts the run. A no: ask what to change, change it, ask again.

## 3. Run

1. Build in small steps on that branch, following `docs/EXTENDING.md`, in the founder's brand.
2. Anything a member saves is theirs. A new table gets row level security, so a member sees only their own rows, and a test in `tests/e2e/security.spec.ts` that a second member cannot read them.
3. Run the app's checks: `pnpm verify:source` (code style, types, unit tests, build, secret scan, package audit). Fix what this week's work broke and run them again once. The package audit may report problems in packages the base app came with: record them, do not chase them.
4. Restart the app with the new build: `node scripts/start-local.mjs --stop`, then start it again as in Reads step 4, so it keeps running after your reply. It applies new database changes. Wait for "Your app is running" in `.local/start.log`. If the journey keeps member data, now run `pnpm exec playwright test tests/e2e/security.spec.ts --project=desktop`, after the restart has applied the new table. Then: "It's running. Open http://127.0.0.1:4310 and try this: <done test>. Tell me how it went." First time on this app: "Choose **Create an account**, with an address ending in @example.test and a password of 12 or more characters."
5. Fix what they find and ask again, once. Still failing: the result is "Not passed yet".
6. **Screenshots.** Write `docs/epics/epic-2/steps.json`, three to six steps of the journey (shape: `docs/epics/example/steps.json`). Run `node scripts/screens.mjs --url http://127.0.0.1:4310 --steps docs/epics/epic-2/steps.json --out docs/epics/epic-2/screens/`. Choose steps whose screens show no email address or person's name. Check it ends "Saved X of X screenshots" and look at each picture. It fails: "Please take a screenshot of each step and drop them in docs/epics/epic-2/screens/, then tell me." Then name them `01-<step>.png` and so on, in journey order, and write `screens.json` in that folder yourself (`file`, `name`, `caption` for each).
7. **The page.** Write `docs/epics/epic-2/page.json` and run `node scripts/screens.mjs --page docs/epics/epic-2/page.json --out docs/week-15.html`. If you have a tool that publishes a Claude artifact, publish `docs/week-15.html` with it: that is the page link. If not, or it fails, open the file for the founder; the page link is `docs/week-15.html` on GitHub after the save.

"Here's your screenshots page." Up to three lines.

The page, in order:

1. **Hero:** "Epic 2: <journey name>" and one sentence on what a member can now do.
2. **The journey:** three to six real screenshots from `http://127.0.0.1:4310`, in order, one line under each.
3. **The done test:** the sentence, its true result ("Passed" or "Not passed yet") and the date.
4. **The checks:** the checks that ran, by plain name, with their results.
5. **What I learnt:** three lines.

Good means: every picture is the founder's own app, running, in their brand; a stranger can follow the journey from the pictures alone; the done test matches `goal.md`.

## 4. Save

"Would you like me to save this week? Here is everything I'll save:"

- **In your vault:** `what-i-learnt-epic-2.md` in full; the "My app" lines in `README.md`; its `README.md` row: `what-i-learnt-epic-2.md` | What I learnt building epic 2.
- **In your app:** the list of changed files, `docs/epics/epic-2/`, `docs/week-15.html`, and `docs/vault.txt` if it is new.

```
# What I learnt: epic 2, <journey name>
## What we built
## How it works        (plain words, no code)
## What I learnt
## What broke and how we fixed it
## Screens             (the page link)
## Next: epic 3
```

```
## My app
- Code: <the app's GitHub link>
- Start it: open Docker Desktop, open the app folder in Claude Code and type "start my app".
- Epics done: 1, 2      (add 2 only if its done test passed)
```

On yes: both saves by `code-save.md`. Only when both read back right: "Great. Saved and merged into your vault, and your app's code is saved on GitHub."

## 5. Build Now

Only if the done test passed and both saves read back right. If its tools are here and the task was found: "Would you like me to save the screenshots page on your Week 15 task in Build Now and mark it done?" By `build-now.md`, output title "My first journey". Tools not here: "If you use Build Now, mark Epic 2: first journey done there and paste this link on it: <page link>."

## Close

"That's Week 15 done. Week 16: epic 3, your next journey."

## When something fails

- **A step waits on the founder** (an account, a key, a try on their phone): build and check what you can, then still offer the save. The page says "Not passed yet" for what waits, `what-i-learnt-epic-2.md` says what is left, and nothing is marked done.
- **The app will not start:** one line naming what failed, one fix attempt, then stop: "<what is wrong>. Ask at Saturday office hours in Everyday with this message."
- **The done test fails after one fix:** the page says "Not passed yet" with the date, `what-i-learnt-epic-2.md` says what is left, and nothing is marked done.
- **A save step fails:** one line naming the step and what is on GitHub now.

Never deploy, never touch a hosted service, never reset the app's data, never push straight to main.
