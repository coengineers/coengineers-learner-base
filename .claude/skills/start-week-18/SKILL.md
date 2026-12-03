---
name: start-week-18
description: "Runs Week 18, Epic 5: test every feature, in Claude Code. Use for start week 18. Tests every PRD feature end to end as two members and makes the test results page."
license: Proprietary. CoEngineers apprenticeship use only.
metadata:
  version: "3.0.0"
  week: "W18"
  course: "Ship"
  author: "CoEngineers"
---

# Week 18: Epic 5, test every feature

**Write nothing to the founder while you read or save.** One reply when the reads, or the save, are done. During a long build, a short plain progress line now and then is fine, never naming a command, branch or tool.

## Where you are

This week runs in Claude Code, in the founder's app folder. If you cannot run commands on this computer, or this folder has no `scripts/start-local.mjs`, reply with exactly this and stop:

"This week runs in Claude Code. Open the Claude desktop app, choose Code, open your app folder and type `start week 18`."

On Windows, reply only "This week runs on a Mac for now. Ask at Saturday office hours in Everyday about Windows." and stop.

Otherwise, before your first reply, read silently: `references/session-rules.md` (how you sound and what is never said; its vault search and five turns are replaced by this file), `references/code-save.md` (both saves) and, if Build Now tools are here, `references/build-now.md`.

- **Outcome:** every feature tested on the founder's computer, and two members kept apart.
- **Artifact:** a page of the test results, with screenshots.
- **Vault:** `testing.md`, `what-i-learnt-epic-5.md`, and `README.md` updated.
- **Done test:** Every feature in my PRD has a passing line in testing.md, member B cannot see member A's private data, and the page shows the results.

The founder does not type commands or read code. You run every command and say what it did in plain words, never the command itself. Never print a key or anything in `.local/` or `.dev.vars`.

## Reads, before your first reply

1. **The vault.** Its address is in the app's `docs/vault.txt`. Not there: first ask only "Please paste your vault's address from GitHub, so I can read your plan.", wait, then read; the address goes in `docs/vault.txt` in this week's app save. Read from main with the GitHub connector if its tools are here, otherwise with `gh` as `code-save.md` says: `prd.md` (What version 1 does, Epics 1 to 5), `what-i-learnt-epic-4.md`, `design.md`, `README.md` (My app).
2. **The app.** `docs/epics/epic-2/` to `docs/epics/epic-4/` (each done test), `tests/e2e/journeys/`, `tests/e2e/members.ts`, `docs/EXTENDING.md`.
3. **Docker.** `docker info`. Not running: open with "Open Docker Desktop, then tell me." and wait.
4. **Start the app** so it keeps running after your reply: `mkdir -p .local && nohup node scripts/start-local.mjs > .local/start.log 2>&1 &`. Wait until `.local/start.log` says "Your app is running"; an error line in the log, or nothing after five minutes: follow "When something fails".
5. **Build Now**, only if its tools are here: find the Week 18 task by `build-now.md`.

## 1. Session

"Hi <first name>. Last week you built epic 4: <What we built, one line>. This week is epic 5: testing every feature from start to finish, the way a member would, and checking two members are kept apart. Here is epic 5 from your PRD:" Then up to five lines from epic 5. Then "Here is every feature (one thing your app lets a member do) I'll test:" and the list from "What version 1 does" and epics 1 to 4, up to eight lines, each with how you'll test it in a few words. "Anything you'd add?"

## 2. Questions and goal

First start a new branch from the latest main, as `code-save.md` says. Up to two rounds, up to three questions a round, each with your proposal from `prd.md` and the app:

- Which data is private to each member, and which is shared on purpose (for example, posts every member sees).
- Any feature the PRD missed that the app now has.

Write the questions and answers to `docs/epics/epic-5/questions.md`. Then write `docs/epics/epic-5/goal.md`, up to ten lines, and show it:

```
# Epic 5: test every feature
## What I'll build
An end-to-end test for each feature: <the list, one short line>.
A check that member B cannot see member A's <private data>.
## Done test
Every feature in my PRD has a passing line in testing.md, member B cannot see member A's private data, and the page shows the results.
```

"Shall I build this?" The yes starts the run. A no: ask what to change, change it, ask again.

## 3. Run

1. **One test a feature.** For each feature, an end-to-end test (trying a whole journey from start to finish, the way a member would) that is also an automated test (a check the app runs on itself, so you know a journey still works after a change): `tests/e2e/journeys/<feature>.spec.ts`. Keep the tests from earlier weeks that already cover a feature. Sign in only with `memberA()` and `memberB()` from `tests/e2e/members.ts`, so the same tests can run online in Week 19.
2. **Two members kept apart.** One test where member A saves the founder's own kind of private data and member B, signed in separately, cannot read it, through the screens and through the app's API. Anything shared on purpose must still show to both.
3. **Run them** on the latest build: restart with `node scripts/start-local.mjs --stop`, start it again as in Reads step 4 and wait for "Your app is running" (it applies new database changes). Then `node scripts/member-check.mjs` and `node scripts/journeys.mjs`. After a fix that changes the database, restart the same way before running them again. Member B seeing member A's private data is fixed before anything else, then both are run again. Every other failure: fix it once and run it again. Record each feature's result, and every failure with what changed and the re-run, in `testing.md` as you go. Still failing after one fix: "Not passed yet" and what is left.
4. **Checks.** `pnpm verify:source` (code style, types, unit tests, build, secret scan, package audit). Fix what this week's work broke and run them again once. The package audit may report problems in packages the base app came with: record them, do not chase them.
5. **The founder's try.** "Open http://127.0.0.1:4310. Try <main journey> as yourself, then sign in as a second member and check you cannot see the first's <private data>." The first time: "Make the second member with Create an account: another address ending in @example.test and a password of 12 or more characters. Sign out, then sign in as that member." Ask how it went; fix what they find once, run the tests again, ask again.

**Screenshots.** Two runs. First `docs/epics/epic-5/steps.json` (shape: `docs/epics/example/steps.json`): each feature's main screen, then member A's view of the private data. Run `node scripts/screens.mjs --url http://127.0.0.1:4310 --steps docs/epics/epic-5/steps.json --out docs/epics/epic-5/screens/`. Then `docs/epics/epic-5/steps-b.json` with member B's view of the same place, run with `--member b --out docs/epics/epic-5/screens-b/`. Mask any email address or name (`{ "mask": "<label or text>" }`). A button whose label shows more than once: `{ "click": { "text": "<label>", "index": 0 } }`; a part lower down the page: `{ "scrollTo": "<its heading>" }`. Check each run ends "Saved X of X screenshots" and look at each picture. It fails: "Please take a screenshot of each step and drop them in docs/epics/epic-5/screens/, then tell me." Then name them `01-<step>.png` and so on, in order, and write `screens.json` in that folder yourself (`file`, `name`, `caption` for each).

**The page.** Write `docs/epics/epic-5/page.json` (shape: `docs/epics/example/page.json`) with `"screens": ["docs/epics/epic-5/screens/", "docs/epics/epic-5/screens-b/"]`, the checks as one line per feature with its result, and two sections: "Two members kept apart" (what A can see, what B can and cannot see) and "Fixed" (what failed, what changed, the re-run; "Nothing failed" if so). Run `node scripts/screens.mjs --page docs/epics/epic-5/page.json --out docs/week-18.html`. If you have a tool that publishes a Claude artifact, publish `docs/week-18.html` with it: that is the page link. If not, or it fails, open the file for the founder; the page link is `docs/week-18.html` on GitHub after the save.

"Here's your test results page." Up to three lines.

The page, in order:

1. **Hero:** "Epic 5: every feature tested" and the date.
2. **Every feature:** a screenshot each, its caption saying what was tried, and its result in the checks.
3. **Two members kept apart:** member A's view, member B's view, what each can and cannot see.
4. **Fixed:** what failed, what changed, the re-run.
5. **The done test:** its true result ("Passed" or "Not passed yet") and the date; **What I learnt:** three lines.

Good means: every feature in `prd.md` has a row; every result ran this week.

## 4. Save

"Would you like me to save this week? Here is everything I'll save:"

- **In your vault:** `testing.md` and `what-i-learnt-epic-5.md` in full; the changed `## My app` line in `README.md`; two rows: `testing.md` | Every feature's test result, and `what-i-learnt-epic-5.md` | What I built and learnt in epic 5.
- **In your app:** the tests in `tests/e2e/journeys/`, any fixes in plain words, `docs/epics/epic-5/`, `docs/week-18.html`, and `docs/vault.txt` if it is new.

```
# Feature tests
## Feature checklist
## How we test          (plain words: each journey tried as a member would, as two members)
## Results              (table: Feature | Result | Date)
## Fixed
## Still open
```

```
# What I learnt: epic 5, test every feature
## What we built
## How it works        (plain words, no code)
## What I learnt
## What broke and how we fixed it
## Screens             (the page link)
## Next: epic 6
```

`README.md` `## My app`: "- Epics done: 1, 2, 3, 4, 5", adding 5 only if the done test passed. Up to 40 lines a file. On yes: both saves by `code-save.md`. Only when both read back right: "Great. Saved and merged into your vault, and your app's code is saved on GitHub." with the two links.

## 5. Build Now

Only if the done test passed and both saves read back right. If its tools are here and the task was found: "Would you like me to save the test results page on your Week 18 task in Build Now and mark it done?" By `build-now.md`, output title "My test results". Tools not here: "If you use Build Now, mark Epic 5: test every feature done there and paste this link on it: <page link>."

## Close

"That's Week 18 done. Week 19: epic 6, move your app to staging."

Say it only when both saves are on main and the done test passed. Otherwise one line on what is left, then "Week 18 is still open."

## When something fails

- **A step waits on the founder** (an account, a key, a try on their phone): build and check what you can, then still offer the save. The page says "Not passed yet" for what waits, `what-i-learnt-epic-5.md` says what is left, and nothing is marked done.
- **The app will not start:** one line naming what failed, one fix attempt, then stop: "<what is wrong>. Ask at Saturday office hours in Everyday with this message."
- **A feature still fails after one fix:** its line in `testing.md` and the page say "Not passed yet" with what is left, and nothing is marked done.
- **Member B can still see member A's private data after a fix:** the week stays open; the page and `testing.md` say so first.
- **A save step fails:** one line naming the step and what is on GitHub now.

Never deploy, never touch a hosted service, never reset the app's data, never push straight to main.
