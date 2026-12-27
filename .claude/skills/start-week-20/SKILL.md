---
name: start-week-20
description: "Use this for start week 20. Epic 7: harden the app, in Claude Code. Checks members are kept apart and pages are quick, fixes the worst, re-checks on staging."
license: Proprietary. CoEngineers apprenticeship use only.
metadata:
  version: "3.0.3"
  week: "W20"
  course: "Ship"
  author: "CoEngineers"
---

# Week 20: Epic 7: harden the app

**Your first word in a turn comes after its reads, and your save report after the save's last check.** Text before a tool call shows to the founder as a stray message: never a note about the step you are on. During a long build, a short plain line on what now works is fine, never naming a command, file, branch or tool.

- The opening comes first, word for word; a request (Docker, the vault's address) is its last line.
- At most two rounds of up to three questions, each with your proposal.
- Follow `references/session-rules.md` and `references/code-save.md`. Run `scripts/lab_check.py` with `page`, `app` and `preview` before showing them, `before-push` on yes, `saved` and `app --after` after saving, and `close` before your last line.
- Nothing firmer than what ran: a result from this computer is "on your computer"; a check you did not see pass is "Not passed yet".
- The close line, or "Week 20 is still open.", is your last line.

## Where you are

This week runs in Claude Code, in the founder's app folder. If you cannot run commands on this computer, or this folder has no `scripts/start-local.mjs`, reply with exactly this and stop:

"This week runs in Claude Code. Open the Claude desktop app, choose Code, open your app folder and type `start week 20`."

Otherwise, before your first reply, read: `references/session-rules.md` (how you sound and what is never said; its vault search and five turns are replaced by this file), `references/code-save.md` (starting the app, both saves), `references/going-online.md` (older copies, going back) and, if Build Now tools are here, `references/build-now.md`. No `scripts/background.mjs` in the app: before anything else, follow "Start the app" in `code-save.md`.

- **Outcome:** security and speed checked and fixed before real members.
- **Artifact:** a page of screenshots: the checks, the fixes, the re-checks on staging.
- **Vault:** `hardening.md`, `what-i-learnt-epic-7.md`, and `README.md` updated.
- **Done test:** The check that members are kept apart and the speed check both pass, the fixes are checked again on staging, and hardening.md is in my vault.

The founder does not type commands or read code. You run every command and never name one. Never print a key or anything in `.local/` or `.dev.vars`. Never ask for a key, token or password in the chat. Security first: the member check runs before anything else.

## Reads, before your first reply

1. **The vault.** Its address is in the app's `docs/vault.txt`. Not there: give the opening from what the app holds, with "Please paste your vault's address from GitHub, so I can read your plan." as its last line, then read it; the address goes in `docs/vault.txt` in this week's app save. Read from main with the GitHub connector if its tools are here, otherwise with `gh` as `code-save.md` says: `prd.md` (Epic 7), `what-i-learnt-epic-6.md`, `testing.md` (Results, Still open), `staging.md` (The staging address, How a change gets to staging), `design.md`, `README.md` (My app).
2. **The app.** `docs/epics/epic-6/`, `hosted.json`, `tests/e2e/journeys/`.
3. **Docker.** `docker info`, on its own. Not running: "Open Docker Desktop, then tell me." goes after the opening, as its last line.
4. **Start the app** so it keeps running after your reply: `node scripts/start-local.mjs --background` (no `scripts/background.mjs`: "Start the app" in `code-save.md`). Wait until `.local/start.log` says "Your app is running"; an error line in the log, or nothing after five minutes: follow "When something fails".
5. **Build Now**, only if its tools are here: find the Week 20 task by `build-now.md`.

## 1. Session

"Hi <first name>. Last week you built epic 6: <What we built, one line>. This week is epic 7: hardening, making your app safer and faster before real members arrive. Here is epic 7 from your PRD:" The "What we built" line says staging is online only if `hosted.json` has its address. Then up to five lines. Say "security (keeping each member's data private and your app safe from misuse)" and "member data (what your app keeps about each member: only that member, and you, should see it)" the first time. "I'll check first and show you what I find. Anything you're worried about?" Then your guess, from epic 7: "I'd guess <one worry it names>." Up to 120 words in all. Stop and wait.

## 2. Questions and goal

**After their reply, check first, before you change any code.** Run `node scripts/member-check.mjs` (two members kept apart), then `node scripts/performance.mjs --seconds 60` (how quickly the app answers), then `node scripts/journeys.mjs`. Read each last line. The speed check times how fast the app answers on the computer it ran on, nothing more: a page, a phone or a later slowdown it did not time is "Not measured yet", never a result. Add anything the founder is worried about and anything under Still open in `testing.md`.

Then start a new branch from the latest main, as `code-save.md` says. Show what you found, worst first: member data before speed, speed before anything else. Up to two rounds, up to three questions a round, each with your proposal: which fixes to make this week (the worst, at most three); what to leave under "Still to watch". A yes to a fix is not the yes to build: the goal and "Shall I build this?" come first. Write the findings, questions and answers to `docs/epics/epic-7/questions.md`. Never put member data or attack detail in it: say what kind of data and what was wrong, in plain words.

Then write `docs/epics/epic-7/goal.md`, up to ten lines, and show it:

```
# Epic 7: harden the app
## What I'll build
<each fix, one line, worst first>
Both checks again on your computer, then on staging.
## Done test
The check that members are kept apart and the speed check both pass, the fixes are checked again on staging, and hardening.md is in my vault.
```

"Shall I build this?" The yes starts the run. A no: ask what to change, change it, ask again.

## 3. Run

**How every online change goes.** Every hosted step is `node scripts/deploy-hosted.mjs <step> --target staging`. Run a changing step first without `--yes`: it prints what it would do and changes nothing. Say that in one plain line: "I'm about to <change> on staging. Shall I?" Wait. Only that change's yes counts; the goal's yes does not. On yes, run the same step with `--yes`. A no: stop the online steps and ask what to change. A retry is a new change and needs a new yes.

1. **Fix, worst first,** on that branch, small and following `docs/EXTENDING.md`. Each fix that closes a gap between members gets a test in `tests/e2e/journeys/` that fails without it. Describe each test by what it checks (the app's answers or the screen), no more.
2. **Check again on your computer.** Restart with `node scripts/start-local.mjs --stop`, then start it again as in Reads step 4, so it keeps running after your reply, and wait for "Your app is running" in `.local/start.log`. Then `node scripts/member-check.mjs`, `node scripts/performance.mjs --seconds 60`, `node scripts/journeys.mjs`, and `pnpm verify:source` (record the package audit's summary line as it printed, do not chase it). Write each result and its date as you go.
3. **Staging**, only when the member check and every journey test that keeps two members apart pass on your computer; a gap between members that is still open stops the week here. `node scripts/deploy-hosted.mjs check --target staging` should end "Ready for staging." (Cloudflare signed out: `login`, and "A page headed **Wrangler wants to access your account** opens. Tick your account, press **Review permissions**, then allow it on the next screen. Then tell me." The Supabase token missing: the token file, as in Week 19.) Then, one yes each: `database` if a fix changed the database, then `deploy`. It ends "Your staging app is running: <address>".
4. **Check again on staging.** `node scripts/member-check.mjs --target staging`, `node scripts/performance.mjs --target staging`, `node scripts/journeys.mjs --target staging`. Each fix needs its own staging result. Then: "Open <staging address> and try <fixed journey>. Tell me how it went."
5. A staging change that broke a journey that passed before, and one fix did not work: "Shall I put back the version that worked?" On yes, `back --yes`, check again and say which version is running.

**Screenshots.** Two runs at the staging address (staging not online: at `http://127.0.0.1:4310`, each caption saying it is on your computer). `docs/epics/epic-7/steps.json` (shape: `docs/epics/example/steps.json`): each fixed screen, scrolled to what changed (`{ "scrollTo": "<its label or heading>" }`), then member A's view of the private data. `docs/epics/epic-7/steps-b.json`: member B's view of the same place, run with `--member b --out docs/epics/epic-7/screens-b/`. Run `node scripts/screens.mjs --url <staging address> --steps docs/epics/epic-7/steps.json --out docs/epics/epic-7/screens/` first. Mask any email address or name (`{ "mask": "<label or text>" }`). Check each run ends "Saved X of X screenshots" and look at each picture. It fails: "Please take a screenshot of each step and drop them in docs/epics/epic-7/screens/, then tell me." Then name them `01-<step>.png` and so on, in order, and write `screens.json` in that folder yourself (`file`, `name`, `caption` for each).

**The page.** Write `docs/epics/epic-7/page.json` (shape: `docs/epics/example/page.json`) with `"screens": ["docs/epics/epic-7/screens/", "docs/epics/epic-7/screens-b/"]`, the checks (member check and speed check, on your computer and on staging, each with its result in plain words and its date), and two sections, in this order: "Speed check" (what it timed and the result, on your computer and on staging, each dated) and "What we fixed" (each fix: the risk, who it affected, the fix, its staging re-check). Run `node scripts/screens.mjs --page docs/epics/epic-7/page.json --out docs/week-20.html`, then the page check on it (`session-rules.md` step 1, with the fonts and colours in `design.md`); fix what it lists, as it says, in `page.json` or `screens.json` and make the page again. If you have a tool that publishes a Claude artifact, publish `docs/week-20.html` with it: that is the page link. If not, or it fails, open the file for the founder; its link is `docs/week-20.html` on GitHub, once the app check says the app's code is there.

"Here's your screenshots page." Up to three lines.

The page, in order:

1. **Hero:** "Epic 7: hardened" and one sentence on what is now safer and faster, no more than the checks showed.
2. **The screens:** the fixed screens and the two members' views, one line under each.
3. **Speed check** and 4. **What we fixed:** the sections above.
5. **The done test:** its true result ("Passed" or "Not passed yet") and the date.
6. **The checks:** as above.
7. **What I learnt:** three lines.

Good means: both checks ran this week; each fix has its own staging re-check.

## 4. Save

Prepare these files, then follow “Show both saves” in `references/code-save.md` before asking for a yes.

- **Vault files.** `hardening.md` and `what-i-learnt-epic-7.md` in full; the changed `## My app` line in `README.md`; two rows: `hardening.md` | What I checked and fixed before going live, and `what-i-learnt-epic-7.md` | What I built and learnt in epic 7.
- **In your app:** every file the app check lists, one a line, by name, nothing grouped: the fixes and tests, `hosted.json` if it changed, each file in `docs/epics/epic-7/` (pictures included), `docs/week-20.html`, and `docs/vault.txt` if it is new.

```
# Hardening
## Security checks     (the member check: what was checked, the result, the date; never the data itself)
## Speed check         (what it timed and the result, on your computer and on staging; not timed: "Not measured yet")
## What we fixed
## Still to watch      (what was left, and why)
```

```
# What I learnt: epic 7, hardening
## What we built
## How it works        (plain words, no code)
## What I learnt
## What broke and how we fixed it   (only what you saw fail)
## Screens             (the page link)
## Next: epic 8
```

`README.md` `## My app`: "- Epics done: 1, 2, 3, 4, 5, 6, 7", adding 7 only if the done test passed. Up to 40 lines a file. On yes: both saves by `code-save.md`, reported only in the words its two checks print.

## 5. Build Now

Only if the done test passed and both saves read back right. If its tools are here and the task was found: "Would you like me to save the screenshots page on your Week 20 task in Build Now and mark it done?" By `build-now.md`, output title "My app, hardened". Tools not here: "If you use Build Now, mark Epic 7: harden the app done there and paste this link on it: <page link>."

## Close

"That's Week 20 done. Week 21: epic 8, put your app live."

Say it only when both saves are on main and the done test passed. Otherwise one line on what is left, then "Week 20 is still open."

## When something fails

- **A step waits on the founder** (an account, a key, a try on their phone): build and check what you can, then still offer the save. The page says "Not passed yet" for what waits, `what-i-learnt-epic-7.md` says what is left, and nothing is marked done.
- **A member-data leak that cannot be fixed this week:** it goes under "Still to watch" as member data, the page says "Not passed yet", and Week 21 does not start until it is fixed.
- **Speed outside the check's limits after one fix:** recorded under "Still to watch", the page says "Not passed yet", and the week stays open. No chasing beyond that.
- **A sign-in, an online step or the app will not start:** one line naming what failed, one fix attempt (a retried online change needs its own yes), then stop: "<what failed>. Bring this message to office hours." Nothing is marked done.
- **A save step fails:** one line naming the step and what is on GitHub now.

Never change anything online without that change's own yes, never touch the live app, never reset the app's data, never push straight to main.
