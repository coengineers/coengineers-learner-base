---
name: start-week-19
description: "Use this for start week 19. Epic 6: move to staging, in Claude Code. Puts a private copy online, re-runs every journey there and makes the page."
license: Proprietary. CoEngineers apprenticeship use only.
metadata:
  version: "3.0.3"
  week: "W19"
  course: "Ship"
  author: "CoEngineers"
---

# Week 19: Epic 6: move to staging

**Your first word in a turn comes after its reads, and your save report after the save's last check.** Text before a tool call shows to the founder as a stray message: never a note about the step you are on. During a long build, a short plain line on what now works is fine, never naming a command, file, branch or tool.

- The opening comes first, word for word; a request (Docker, the vault's address) is its last line.
- At most two rounds of up to three questions, each with your proposal.
- Follow `references/session-rules.md` and `references/code-save.md`. Run `scripts/lab_check.py` with `page`, `app` and `preview` before showing them, `before-push` on yes, `saved` and `app --after` after saving, and `close` before your last line.
- Nothing firmer than what ran: a result from this computer is "on your computer"; a check you did not see pass is "Not passed yet".
- The close line, or "Week 19 is still open.", is your last line.

## Where you are

This week runs in Claude Code, in the founder's app folder. If you cannot run commands on this computer, or this folder has no `scripts/start-local.mjs`, reply with exactly this and stop:

"This week runs in Claude Code. Open the Claude desktop app, choose Code, open your app folder and type `start week 19`."

Otherwise, before your first reply, read: `references/session-rules.md` (how you sound and what is never said; its vault search and five turns are replaced by this file), `references/code-save.md` (starting the app, both saves), `references/going-online.md` (older copies, going back) and, if Build Now tools are here, `references/build-now.md`. No `scripts/background.mjs` in the app: before anything else, follow "Start the app" in `code-save.md`.

- **Outcome:** the app at a private staging address, tested there.
- **Artifact:** a page of screenshots of every journey at the staging address.
- **Vault:** `staging.md`, `what-i-learnt-epic-6.md`, and `README.md` updated.
- **Done test:** My app runs at its staging address, every journey passes there, and staging.md is in my vault.

The founder does not type commands or read code. You run every command and never name one. Never print a key or anything in `.local/` or `.dev.vars`. Never ask for a key, token or password in the chat.

## Reads, before your first reply

1. **The vault.** Its address is in the app's `docs/vault.txt`. Not there: give the opening from what the app holds, with "Please paste your vault's address from GitHub, so I can read your plan." as its last line, then read it; the address goes in `docs/vault.txt` in this week's app save. Read from main with the GitHub connector if its tools are here, otherwise with `gh` as `code-save.md` says: `prd.md` (Epic 6), `what-i-learnt-epic-5.md`, `testing.md` (Feature checklist, Results, Still open), `design.md`, `README.md` (My app).
2. **The app.** `docs/epics/epic-5/`, `docs/DEVELOPING.md` (Staging), `hosted.json`, `tests/e2e/journeys/`.
3. **Docker.** `docker info`, on its own. Not running: "Open Docker Desktop, then tell me." goes after the opening, as its last line.
4. **Start the app** so it keeps running after your reply: `node scripts/start-local.mjs --background` (older copy: as above). Wait until `.local/start.log` says "Your app is running"; an error line in the log, or nothing after five minutes: follow "When something fails".
5. **Build Now**, only if its tools are here: find the Week 19 task by `build-now.md`.

## 1. Session

"Hi <first name>. Last week you built epic 5: <What we built, one line>. This week is epic 6: a private copy of your app online, called staging, where you test before members see it. Here is epic 6 from your PRD:" Then up to five lines. Say "Cloudflare (the service that runs your app on the internet)" and "hosted Supabase (Supabase running online, with its own data, apart from your computer's)" the first time. "Do you have a Cloudflare and a Supabase account yet?" Then your guess: "I'd guess not yet." Up to 120 words in all. Stop and wait.

No account yet: "Make a free one of each, as the Challenge page shows, then tell me." Carry on with the rounds and the goal while they do: the accounts are needed only from Run step 2. Still none when you reach it: do Run step 1 and the screenshots on this computer, then the page and the save, with the staging steps saved as "Not passed yet".

## 2. Questions and goal

First start a new branch from the latest main, as `code-save.md` says. Up to two rounds, up to three questions a round, each with your proposal:

- The staging address: "<app>-staging on your free Cloudflare address. Only people you give it to will know it; it holds test data only."
- Payments stay in Stripe test mode on staging: no real money moves.
- Sign-in emails from staging reach only the people in your Supabase account.

Skip any already answered; the goal and "Shall I build this?" still come before you build.

Write the questions and answers to `docs/epics/epic-6/questions.md`. Then write `docs/epics/epic-6/goal.md`, up to ten lines, and show it:

```
# Epic 6: move to staging
## What I'll build
Your app online at a private staging address, with its own hosted Supabase: no data copied from your computer.
Every journey in testing.md tried again there.
## Done test
My app runs at its staging address, every journey passes there, and staging.md is in my vault.
```

"Shall I build this?" The yes starts the run. A no: ask what to change, change it, ask again.

## 3. Run

**How every online change goes.** Every hosted step is `node scripts/deploy-hosted.mjs <step> --target staging`. Run a changing step first without `--yes`: it prints what it would do and changes nothing. Say that in one plain line: "I'm about to <change> on staging. Shall I?" Wait. Only that change's yes counts; the goal's yes does not. On yes, run the same step with `--yes`. A no: stop the online steps and ask what to change. A retry is a new change and needs a new yes.

1. **Checks first.** `pnpm verify:source` (record the package audit's summary line as it printed, do not chase it) and `node scripts/journeys.mjs` on the running app. Anything failing here is fixed before anything goes online.
2. **Signing in.** Cloudflare: first say "I'm opening Cloudflare in your browser. A page headed **Wrangler wants to access your account** opens. Tick your account, press **Review permissions**, then allow it on the next screen. I'll carry on when it's done.", then run `node scripts/deploy-hosted.mjs login --target staging`, which waits for you to finish. Supabase cannot sign in from Claude Code, so it uses a token kept in a private file: open https://supabase.com/dashboard/account/tokens in the browser and run `node scripts/deploy-hosted.mjs key-file --target staging --name supabase-token`. "In Supabase, press **Generate new token**, name it after your app, copy it, paste it into the file I opened, save and close the file, then tell me." A token pasted in the chat: "Please delete that from this chat. I'll open the file for it." and never use it. Then `node scripts/deploy-hosted.mjs check --target staging`: it should end "Ready for staging." Each "Missing:" line: do what it says or ask the founder for it, one at a time; any still missing go in what is left. No name yet for the free Cloudflare address: "In Cloudflare, open Workers & Pages and choose a name for your free address. I'd suggest <your business name>. Then tell me the name." Save it in `hosted.json` as the line says. Several Supabase organisations: ask which one owns the app, by the name Supabase shows, proposing the one named like the app, and save it as the line says.
3. **The plan.** `node scripts/deploy-hosted.mjs plan --target staging`. Say in up to four plain lines what will go online.
4. **The changes, one yes each, in this order:**
   - `create`: staging's own hosted Supabase project, in London. Already recorded in `hosted.json`: say so and skip it.
   - `database`: the app's database changes, applied to staging only.
   - `deploy`: the app at its staging address, with Stripe in test mode. It ends "Your staging app is running: <address>".
   - `members`: two test members on staging, for the checks and screenshots.
5. **Every journey, online.** `node scripts/journeys.mjs --target staging` and `node scripts/member-check.mjs --target staging`. Match the results to every journey in `testing.md`; a journey with no result has not passed. Then: "Open <staging address> and try <main journey>. Tell me how it went." The first time: "Choose **Create an account** with the email you use for Supabase. Staging sends a real email to confirm it, and for now it only reaches you."
6. **Fixes.** Fix what fails, once, locally first; then `database` (if the fix changed the database) and `deploy` again, each with its own yes, and the checks again. A change that broke a journey that passed before, and the fix did not work: "Shall I put back the version that worked?" On yes, `back --yes`, check again and say which version is running.

**Screenshots.** Write `docs/epics/epic-6/steps.json` (shape: `docs/epics/example/steps.json`): one step for each journey in `testing.md`, plus the sign-in page with `"signedOut": true`. Mask any email address or name (`{ "mask": "<label or text>" }`). Run `node scripts/screens.mjs --url <staging address> --steps docs/epics/epic-6/steps.json --out docs/epics/epic-6/screens/`; it signs in as the first staging test member. Staging not online: run the same steps with `--url http://127.0.0.1:4310`, each caption saying it is on your computer. Check it ends "Saved X of X screenshots" and look at each picture: the staging address, no email address. It fails: "Please take a screenshot of each step and drop them in docs/epics/epic-6/screens/, then tell me." Then name them `01-<step>.png` and so on, in order, and write `screens.json` in that folder yourself (`file`, `name`, `caption` for each).

**The page.** Write `docs/epics/epic-6/page.json` (shape: `docs/epics/example/page.json`) with the staging address in the sentence and one section, "What runs where" (the app on Cloudflare, members and data on hosted Supabase, payments in Stripe test mode, nothing copied from the computer). Add `"address": "<staging address>"` only when the screens were taken there. Screens from this computer: no address, and the sentence says staging is not online yet. Run `node scripts/screens.mjs --page docs/epics/epic-6/page.json --out docs/week-19.html`, then the page check on it (`session-rules.md` step 1, with the fonts and colours in `design.md`); fix what it lists, as it says, in `page.json` or `screens.json` and make the page again. If you have a tool that publishes a Claude artifact, publish `docs/week-19.html` with it: that is the page link. If not, or it fails, open the file for the founder; its link is `docs/week-19.html` on GitHub, once the app check says the app's code is there.

"Here's your screenshots page." Up to three lines.

The page, in order:

1. **Hero:** "Epic 6: <app name> on staging", the address, and why it is private: only you have the address, and its data is test data, apart from your computer's and your live app's. Not online yet: the hero and "What runs where" say it is the plan.
2. **Every journey:** a screenshot of each at the staging address (on your computer, labelled so, while staging is not online), one line under each.
3. **What runs where:** the section above.
4. **The done test:** its true result ("Passed" or "Not passed yet") and the date.
5. **The checks:** the journeys, the member check and the app's checks, with their results.
6. **What I learnt:** three lines.

Good means: every journey in `testing.md` was tried at the staging address this week; staging's data is its own.

## 4. Save

Prepare these files, then follow “Show both saves” in `references/code-save.md` before asking for a yes.

- **Vault files.** `staging.md` and `what-i-learnt-epic-6.md` in full; the changed `## My app` lines in `README.md`; two rows: `staging.md` | My staging address and how a change gets there, and `what-i-learnt-epic-6.md` | What I built and learnt in epic 6.
- **In your app:** every file the app check lists, one a line, by name, nothing grouped, pictures included (`hosted.json`: where staging runs and its versions, no keys).

```
# Staging
## The staging address
## What runs where
## How a change gets to staging   (plain words: checks on your computer, your yes, the database changes, the app, the checks again)
## Checks passed                  (each journey, the member check, the date)
```

```
# What I learnt: epic 6, staging
## What we built
## How it works        (plain words, no code)
## What I learnt
## What broke and how we fixed it   (only what you saw fail)
## Screens             (the page link)
## Next: epic 7
```

`README.md` `## My app` gains "- Staging: <address>", and "- Epics done: 1, 2, 3, 4, 5, 6", adding 6 only if the done test passed. No key or secret in any file. Up to 40 lines a file. On yes: both saves by `code-save.md`, reported only in the words its two checks print.

## 5. Build Now

Only if the done test passed and both saves read back right. If its tools are here and the task was found: "Would you like me to save the screenshots page on your Week 19 task in Build Now and mark it done?" By `build-now.md`, output title "My app on staging". Tools not here: "If you use Build Now, mark Epic 6: move to staging done there and paste this link on it: <page link>."

## Close

"That's Week 19 done. Week 20: epic 7, harden your app. Start turning on live payments in Stripe now: it asks for your business details, your bank account and proof of who you are, and approval can take a few days before Week 21."

Say it only when both saves are on main and the done test passed. Otherwise one line on what is left, then "Week 19 is still open."

## When something fails

- **A step waits on the founder** (an account, a key, a try on their phone): build and check what you can, then still offer the save. The page says "Not passed yet" for what waits, `what-i-learnt-epic-6.md` says what is left, and nothing is marked done.
- **A sign-in, an online step or the app will not start:** one line naming what failed, one fix attempt (a retried online change needs its own yes), then stop: "<what failed>. Bring this message to office hours." Nothing is marked done.
- **A journey still fails at the staging address after one fix:** the page says "Not passed yet" with the date, `staging.md` says what is left, and nothing is marked done.
- **A save step fails:** one line naming the step and what is on GitHub now.

Keys and tokens go only into the private files the script opens, never into the chat, the vault, a page or a screenshot. Never change anything online without that change's own yes, never touch the live app, never reset the app's data, never push straight to main.
