---
name: start-week-16
description: "Runs Week 16, Epic 3: next journey, in Claude Code. Use for start week 16. Builds the next journey, checks the first still works and makes the screenshots page."
license: Proprietary. CoEngineers apprenticeship use only.
metadata:
  version: "3.0.0"
  week: "W16"
  course: "Ship"
  author: "CoEngineers"
---

# Week 16: Epic 3: next journey

**Write nothing to the founder while you read or save.** One reply when the reads, or the save, are done. During a long build, a short plain progress line now and then is fine, never naming a command, branch or tool.

## Where you are

This week runs in Claude Code, in the founder's app folder. If you cannot run commands on this computer, or this folder has no `scripts/start-local.mjs`, reply with exactly this and stop:

"This week runs in Claude Code. Open the Claude desktop app, choose Code, open your app folder and type `start week 16`."

On Windows, reply only "This week runs on a Mac for now. Ask at Saturday office hours in Everyday about Windows." and stop.

Otherwise, before your first reply, read silently: `references/session-rules.md` (how you sound and what is never said; its vault search and five turns are replaced by this file), `references/code-save.md` (both saves) and, if Build Now tools are here, `references/build-now.md`.

- **Outcome:** the next journey works on the founder's computer, and the first still works.
- **Artifact:** a page of screenshots of the new journey, and one of the first still working.
- **Vault:** `what-i-learnt-epic-3.md`, and `README.md` updated.
- **Done test:** Both journeys pass their done tests on my computer, the page shows the new one, and what-i-learnt-epic-3.md is in my vault.

The founder does not type commands or read code. You run every command and say what it did in plain words, never the command itself. Never print a key or anything in `.local/` or `.dev.vars`.

## Reads, before your first reply

1. **The vault.** Its address is in the app's `docs/vault.txt`. If it is missing, ask once: "Please paste your vault's address from GitHub, so I can read your plan." Wait for the answer; the address goes in `docs/vault.txt` in this week's app save. Read from main with the GitHub connector if its tools are here, otherwise with `gh` as `code-save.md` says: `prd.md` (Epic 3), `what-i-learnt-epic-2.md` (What we built, What broke and how we fixed it), `design.md` and `README.md` (My app).
2. **The app.** `docs/epics/epic-2/goal.md`, `tests/e2e/journeys/` if it is there, `apps/web/src/brand.ts`, `docs/EXTENDING.md`.
3. **Docker.** Run `docker info`. If it is not running: "Open Docker Desktop, then tell me." Wait until it is running.
4. **Start the app** so it keeps running after your reply: `mkdir -p .local && nohup node scripts/start-local.mjs > .local/start.log 2>&1 &`. Wait until `.local/start.log` says "Your app is running"; an error line in the log, or nothing after five minutes: follow "When something fails".
5. **Build Now**, only if its tools are here: find the Week 16 task by `build-now.md`.

## 1. Session

"Hi <first name>. Last week you built epic 2: <What we built, one line>. This week is epic 3, your next journey: <one line from prd.md>. Here is epic 3 from your PRD:" Then up to five lines: what a member does, what they see, the done test. "Anything you'd add or change?" Up to 120 words. Say "journey (the steps a member takes to get one thing done)" the first time.

No `what-i-learnt-epic-2.md`: take the line from the app's `docs/epics/epic-2/goal.md`. No epic 3 in `prd.md`: "Your PRD has no epic 3 yet. In a sentence, what should a member be able to do next?"

## 2. Questions and goal

First start a new branch from the latest main, as `code-save.md` says, keeping any edits already in the folder. If `docs/vault.txt` was missing, write the vault's GitHub address there now. Ask up to two rounds, up to three questions a round, each with a proposal from the vault or app. Ask what the member does and sees, what other members can see and what stays private, and what must stay working from epic 2. Write the questions and answers to `docs/epics/epic-3/questions.md`.

Write `docs/epics/epic-3/goal.md`, up to ten lines, and show it:

```
# Epic 3: <journey name>
## What I'll build
<What a member will be able to do, in plain words.>
## Done test
<One sentence the founder can try on their computer.>
Epic 2's done test still passes.
```

"Shall I build this?" The yes starts the run. A no: ask what to change, change it, ask again.

## 3. Run

1. **Epic 2 first.** If `tests/e2e/journeys/` has no test for epic 2 yet, write one from epic 2's done test (`tests/e2e/journeys/epic-2.spec.ts`, signing in only with `memberA()` from `tests/e2e/members.ts`). Run `node scripts/journeys.mjs` and check its last line. It fails before you change anything: say so in one line, fix it once, and run it again. Still failing: record it, and it goes on the page as "Not passed yet".
2. Build in small steps on that branch, following `docs/EXTENDING.md`, in the founder's brand. Anything a member saves is theirs: a new table gets row level security, so a member sees only their own rows. Share only what the founder agreed to share.
3. Write epic 3's own test, `tests/e2e/journeys/epic-3.spec.ts`, from its done test: as member A, and as member B for anything that must stay private or must be shared. Run the app's checks: `pnpm verify:source` (code style, types, unit tests, build, secret scan, package audit). Fix what this week's work broke and run them again once. The package audit may report problems in packages the base app came with: record them, do not chase them.
4. Restart with `node scripts/start-local.mjs --stop`, then start it again as in Reads step 4, so it keeps running after your reply. It applies new database changes. Wait for "Your app is running" in `.local/start.log`. Run `node scripts/journeys.mjs`: both epics' tests. Then: "It's running. Open http://127.0.0.1:4310 and try this: <epic 3 done test>. Then try your first journey again." Wait and ask how both went.
5. Fix what they or the tests find, and ask again, once. Either done test still failing: the result is "Not passed yet".

**Screenshots.** Write `docs/epics/epic-3/steps.json` (shape: `docs/epics/example/steps.json`): three to six steps of the new journey, then one step showing epic 2 still works. Mask any email address or person's name (`{ "mask": "<label or text>" }`). A button whose label shows more than once: `{ "click": { "text": "<label>", "index": 0 } }`; a part lower down the page: `{ "scrollTo": "<its heading>" }`. Run `node scripts/screens.mjs --url http://127.0.0.1:4310 --steps docs/epics/epic-3/steps.json --out docs/epics/epic-3/screens/`. Check it ends "Saved X of X screenshots" and look at each picture. It fails: "Please take a screenshot of each step and drop them in docs/epics/epic-3/screens/, then tell me." Then name them `01-<step>.png` and so on, in order, and write `screens.json` in that folder yourself (`file`, `name`, `caption` for each).

**The page.** Write `docs/epics/epic-3/page.json` (shape: `docs/epics/example/page.json`) and run `node scripts/screens.mjs --page docs/epics/epic-3/page.json --out docs/week-16.html`. If you have a tool that publishes a Claude artifact, publish `docs/week-16.html` with it: that is the page link. If not, or it fails, open the file for the founder; the page link is `docs/week-16.html` on GitHub after the save.

"Here's your screenshots page." Up to three lines.

The page, in order:

1. **Hero:** "Epic 3: <journey name>" and one sentence on what a member can now do.
2. **The journey:** three to six real screenshots of the new journey from the app running on the founder's computer, followed by one showing epic 2 still works. Give each a one-line caption.
3. **The done test:** the sentence from the goal, its true result ("Passed" or "Not passed yet") and the date.
4. **The checks:** what ran, by plain name, with the results.
5. **What I learnt:** three lines.

Good means: both done tests ran on the founder's computer this week, and the captions match what happened.

## 4. Save

"Would you like me to save this week? Here is everything I'll save:"

- **In your vault:** `what-i-learnt-epic-3.md` in full; the changed `## My app` line in `README.md`; its row: `what-i-learnt-epic-3.md` | What I built and learnt in epic 3.
- **In your app:** the changed files in plain words, one line each, the tests in `tests/e2e/journeys/`, `docs/epics/epic-3/`, `docs/week-16.html`, and `docs/vault.txt` if it is new.

```
# What I learnt: epic 3, <journey name>
## What we built
## How it works        (plain words, no code)
## What I learnt
## What broke and how we fixed it
## Screens             (the page link)
## Next: epic 4
```

`README.md` `## My app`: "- Epics done: 1, 2, 3", adding 3 only if both done tests passed. Up to 40 lines a file. On yes: both saves by `code-save.md`. Only when both read back right: "Great. Saved and merged into your vault, and your app's code is saved on GitHub." with the two links.

## 5. Build Now

Only if the done test passed and both saves read back right. If the tools are here and the task was found: "Would you like me to save the screenshots page on your Week 16 task in Build Now and mark it done?" On yes, use `build-now.md` with output title "My next journey" and the screenshots page link. Say what the task read shows.

If the tools are missing: "If you use Build Now, mark Epic 3: next journey done there and paste this link on it: <page link>."

## Close

"That's Week 16 done. Week 17: epic 4, payments and access."

Say it only when both saves are on main and the done test passed. Otherwise one line on what is left, then "Week 16 is still open."

## When something fails

- **A step waits on the founder** (an account, a key, a try on their phone): build and check what you can, then still offer the save. The page says "Not passed yet" for what waits, `what-i-learnt-epic-3.md` says what is left, and nothing is marked done.
- **The app will not start:** one line naming what failed, one fix attempt, then stop: "<what is wrong>. Ask at Saturday office hours in Everyday with this message."
- **The done test fails after one fix:** the page says "Not passed yet" with the date, `what-i-learnt-epic-3.md` says what is left, and nothing is marked done.
- **A save step fails:** one line naming the step and what is on GitHub now.

Never deploy, never change a hosted copy of the app, never reset the app's data, never push straight to main.
