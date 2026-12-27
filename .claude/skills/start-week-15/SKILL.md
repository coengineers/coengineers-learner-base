---
name: start-week-15
description: "Use this for start week 15. Epic 2: first journey, in Claude Code. Builds the first journey from the PRD, runs it and makes the screenshots page."
license: Proprietary. CoEngineers apprenticeship use only.
metadata:
  version: "3.0.3"
  week: "W15"
  course: "Ship"
  author: "CoEngineers"
---

# Week 15: Epic 2: first journey

**Your first word in a turn comes after its reads, and your save report after the save's last check.** Text before a tool call shows to the founder as a stray message: never a note about the step you are on. During a long build, a short plain line on what now works is fine, never naming a command, file, branch or tool.

- The opening comes first, word for word; a request (Docker, the vault's address) is its last line.
- At most two rounds of up to three questions, each with your proposal.
- Follow `references/session-rules.md` and `references/code-save.md`. Run `scripts/lab_check.py` with `page`, `app --page 15` and `preview` as directed below, `before-push` on yes, `saved` and `app --after` after saving, and `close` before your last line.
- Nothing firmer than what ran: a result from this computer is "on your computer"; a check you did not see pass is "Not passed yet".
- The close line, or "Week 15 is still open.", is your last line.

## Where you are

This week runs in Claude Code, in the founder's app folder. If you cannot run commands on this computer, or this folder has no `scripts/start-local.mjs`, reply with exactly this and stop:

"This week runs in Claude Code. Open the Claude desktop app, choose Code, open your app folder and type `start week 15`."

Otherwise, before your first reply, read: `references/session-rules.md` (how you sound and what is never said; its vault search and five turns are replaced by this file), `references/code-save.md` (starting the app, both saves) and, if Build Now tools are here, `references/build-now.md`. No `scripts/background.mjs` in the app: before anything else, follow "Start the app" in `code-save.md`.

- **Outcome:** the first journey from the PRD works on the founder's computer.
- **Artifact:** a page of screenshots of each step, from the app running on localhost.
- **Vault:** `what-i-learnt-epic-2.md`, and `README.md` updated.
- **Done test:** My first journey passed its done test on my own computer, the screenshots page shows each step, and what-i-learnt-epic-2.md is in my vault.

The founder does not type commands or read code. You run every command and never name one. Never print a key or anything in `.local/` or `.dev.vars`.

## Reads, before your first reply

1. **The vault.** Its address is in the app's `docs/vault.txt`. Not there: give the opening without the vault's lines, then as its last line "Please paste your vault's address from GitHub, so I can read your plan."; read it once they do, write the address to `docs/vault.txt`, and bring epic 2 into round 1. Read with the GitHub connector's tools if they are here, otherwise with `gh` as `code-save.md` says: `prd.md` (epic 2), `what-i-learnt-epic-1.md`, `design.md`, `README.md`.
2. **The app.** `docs/epics/epic-1/` if it is there, `apps/web/src/brand.ts`, `docs/EXTENDING.md`.
3. **Docker.** `docker info`. Not running: "Open Docker Desktop, then tell me." is the opening's last line; wait for it.
4. **Start the app**, once Docker runs, so it keeps running after your reply: `node scripts/start-local.mjs --background` (no `scripts/background.mjs`: "Start the app" in `code-save.md`). Do not wait for it before the opening; before you build, check `.local/start.log` says "Your app is running". Refused or failing: the opening still comes first, then "When something fails".
5. **Build Now**, only if its tools are here: find the Week 15 task by `build-now.md`.

Read the current offer and check each variant price across the page, app and stored result as session-rules.md describes.

## 1. Session

"Hi <first name>. Last week you built epic 1: <one short line from what-i-learnt-epic-1.md>. This week is epic 2, your first journey: the steps a member takes to <the main thing, from prd.md>. Here is epic 2 from your PRD:" Then up to five lines: what a member does, what they see, the done test. "Anything you'd add or change?" Up to 120 words in all.

No `what-i-learnt-epic-1.md`: "Last week you got the CoEngineers base app running on your computer, in your brand." No epic 2 in `prd.md`: "Your PRD has no epic 2 yet. In a sentence, what should a member be able to do first?"

## 2. Questions and goal

First start a new branch from the latest main, as `code-save.md` says, keeping any edits already in the folder. Then up to two rounds, up to three questions a round, each with your proposal and where it came from (`prd.md`, `design.md` or the app as it is), or saying it is your suggestion when none of them gives it: what a member sees first, what they do, what is kept and who can see it. Write the questions and answers to `docs/epics/epic-2/questions.md`.

Then write `docs/epics/epic-2/goal.md`, up to ten lines, and show it:

```
# Epic 2: <journey name>
## What I'll build      (plain words, no code)
## Done test            (one sentence the founder checks on localhost)
```

"Shall I build this?" The yes starts the run. A no: ask what to change, change it, ask again.

## 3. Run

1. Build in small steps on that branch, following `docs/EXTENDING.md`, in the founder's brand. If epic 2 already works in this app, keep its code and run the current checks and founder trial. Use earlier notes to guide the checks.
2. Anything a member saves is theirs. A new table gets row level security, so a member sees only their own rows, and a test in `tests/e2e/security.spec.ts` that a second member cannot read them.
3. Run the app's checks: `pnpm verify:source` (code style, types, unit tests, build, secret scan, package audit). Fix what this week's work broke and run them again once. The package audit may report problems in packages the base app came with: record them, do not chase them.
4. Restart the app with the new build: `node scripts/start-local.mjs --stop`, then start it again as in Reads step 4, so it keeps running after your reply. It applies new database changes. Wait for "Your app is running" in `.local/start.log`. If the journey keeps member data, now run `pnpm exec playwright test tests/e2e/security.spec.ts --project=desktop`, after the restart has applied the new table. Then: "It's running. Open http://127.0.0.1:4310 and try this: <done test>. Tell me how it went." First time on this app: "Choose **Create an account**, with an address ending in @example.test and a password of 12 or more characters."
5. Fix what they find and ask again, once. Still failing, or they could not try it: the result is "Not passed yet", whatever your own checks show.
6. **Screenshots.** Write `docs/epics/epic-2/steps.json`, three to six steps of the journey that show every part of the done test (shape: `docs/epics/example/steps.json`). Run `node scripts/screens.mjs --url http://127.0.0.1:4310 --steps docs/epics/epic-2/steps.json --out docs/epics/epic-2/screens/`. Mask any email address or person's name (`{ "mask": "<label or text>" }`); never leave a step out for it. Check it ends "Saved X of X screenshots" and look at each picture. It fails: "Please take a screenshot of each step and drop them in docs/epics/epic-2/screens/, then tell me." Then name them `01-<step>.png` and so on, in journey order, and write `screens.json` in that folder yourself (`file`, `name`, `caption` for each).
7. **The page.** Write a fresh `docs/epics/epic-2/page.json` from this run's checks and captures, even when the journey was built earlier. Set its `title` to "Epic 2: <journey name>". Resolve every screenshot path relative to this manifest and check it points to this run's file inside the app. A missing path in an earlier draft means rebuild the manifest from the current captures. From the app folder run `node scripts/screens.mjs --page docs/epics/epic-2/page.json --out docs/week-15.html`, then finish the page with `page-rules.md`. Copy the finished `docs/week-15.html` byte for byte to this session's `week-15/page.html` and run the page check there (`session-rules.md`, step 1), with `design.md`'s fonts and colours. If a Claude artifact tool is available, show the checked page from that copy and use its link. Otherwise open the checked page for the founder. Its link is the file on GitHub after the save only if the app's copy is on GitHub (`git remote get-url origin`), otherwise use the local file.

"Here's your screenshots page." Up to three lines.

The page, in order:

1. **Hero:** "Epic 2: <journey name>" and one sentence on what a member can now do.
2. **The journey:** three to six real screenshots from `http://127.0.0.1:4310`, in order, one line under each.
3. **The done test:** the sentence, its true result ("Passed" or "Not passed yet") and the date.
4. **The checks:** each check that ran, one a line by plain name, with its result.
5. **What I learnt:** three lines.

Good means: every picture is the founder's own app, running, in their brand; a stranger can follow the journey from the pictures alone; the done test matches `goal.md`.

## 4. Save

Use this session's new working folder for the save, even if a page or note already exists. Read the vault's current main and write the Week 15 note with this run's observations and the current page. If the note already exists, update it with what this run verified or left open. Follow “Show both saves” in `references/code-save.md` before asking for a yes.

For the app check, use `app --record <absolute week-15 folder>/app.json --page 15 <absolute week-15 folder>/page.html` from the app folder. Use the same `--page 15` arguments for the fresh record on yes. If the checked page already matches main and the app check lists no changes, verify that page with `app --after` and carry on with the fresh vault save.

- **Vault files.** `what-i-learnt-epic-2.md` in full; the "My app" lines in `README.md` that change; its `README.md` row: `what-i-learnt-epic-2.md` | What I learnt building epic 2.
- **In your app:** every file the app check lists, one a line, with a few plain words on what changed; each screenshot by name with what it shows.

```
# What I learnt: epic 2, <journey name>
## What we built
## How it works        (plain words, no code)
## What I learnt
## What broke and how we fixed it   (only what you saw fail)
## Screens             (the page link; none: docs/week-15.html in my app's folder)
## Next: epic 3
```

```
## My app
- Code: <the app's GitHub link>
- Start it: open Docker Desktop, open the app folder in Claude Code and type "start my app".
- Epics done: 1, 2      (add 2 only if its done test passed)
```

On yes: both saves by `code-save.md`, then report in the words its two checks print: your app's code is "saved on GitHub" only when the app check says so. Link `what-i-learnt-epic-2.md`, and the page only if it has a link; never a pull request.

## 5. Build Now

Only if the done test passed and both saves read back right. If its tools are here and the task was found: "Would you like me to save the screenshots page on your Week 15 task in Build Now and mark it done?" By `build-now.md`, output title "My first journey". Tools not here and the page has a link: "If you use Build Now, mark Epic 2: first journey done there and paste this link on it: <page link>."

## Close

"That's Week 15 done. Week 16: epic 3, your next journey."

Say it only when both saves are on main and the done test passed. Otherwise one line on what is left, then "Week 15 is still open."

## When something fails

- **A step waits on the founder** (an account, a key, a try on their phone): build and check what you can, then still offer the save. The page says "Not passed yet" for what waits, `what-i-learnt-epic-2.md` says what is left, and nothing is marked done.
- **The app will not start:** one line naming what failed, one fix attempt, then stop: "<what is wrong>. Bring this message to office hours."
- **The done test fails after one fix:** the page says "Not passed yet" with the date, `what-i-learnt-epic-2.md` says what is left, and nothing is marked done.
- **A save step fails:** one line naming the step and what is on GitHub now.

Never deploy, never touch a hosted service, never reset the app's data, never push straight to main.
