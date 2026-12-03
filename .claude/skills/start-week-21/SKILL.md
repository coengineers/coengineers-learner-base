---
name: start-week-21
description: "Runs Week 21, Epic 8: go live, in Claude Code. Use for start week 21. Puts the app live at the founder's own address with live payments and a way back."
license: Proprietary. CoEngineers apprenticeship use only.
metadata:
  version: "3.0.0"
  week: "W21"
  course: "Ship"
  author: "CoEngineers"
---

# Week 21: Epic 8, go live

**Write nothing to the founder while you read or save.** One reply when the reads, or the save, are done. During a long build, a short plain progress line now and then is fine, never naming a command, branch or tool.

## Where you are

This week runs in Claude Code, in the founder's app folder. If you cannot run commands on this computer, or this folder has no `scripts/start-local.mjs`, reply with exactly this and stop:

"This week runs in Claude Code. Open the Claude desktop app, choose Code, open your app folder and type `start week 21`."

On Windows, reply only "This week runs on a Mac for now. Ask at Saturday office hours in Everyday about Windows." and stop.

Otherwise, before your first reply, read silently: `references/session-rules.md` (how you sound and what is never said; its vault search and five turns are replaced by this file), `references/code-save.md` (both saves) and, if Build Now tools are here, `references/build-now.md`.

- **Outcome:** the app live at the founder's own address.
- **Artifact:** a page of screenshots of a new member joining at that address.
- **Vault:** `production.md`, `what-i-learnt-epic-8.md`, and `README.md` updated.
- **Done test:** My app is live at my own address, a new member can join and use it, and production.md says how to go back.

The founder does not type commands or read code. You run every command and say what it did in plain words, never the command itself. Never print a key or anything in `.local/`, `.dev.vars` or `.prod.vars`. Never ask for a key, token, password or card in the chat. You never pay for anything: the founder buys their domain and makes any real payment themselves.

## Reads, before your first reply

1. **The vault.** Its address is in the app's `docs/vault.txt`. Not there: first ask only "Please paste your vault's address from GitHub, so I can read your plan.", wait, then read; the address goes in `docs/vault.txt` in this week's app save. Read from main with the GitHub connector if its tools are here, otherwise with `gh` as `code-save.md` says: `prd.md` (Epic 8), `what-i-learnt-epic-7.md`, `staging.md` (What runs where, How a change gets to staging), `hardening.md` (Security checks, Still to watch), `offer-facts.md` (Price and terms), `design.md`, `README.md` (My app).
2. **The app.** `docs/epics/epic-7/`, `docs/DEVELOPING.md` (Going live), `docs/RECOVERY.md` (How to go back), `hosted.json`, `payments.json`.
3. **Docker.** `docker info`. Not running: open with "Open Docker Desktop, then tell me." and wait.
4. **Start the app** so it keeps running after your reply: `mkdir -p .local && nohup node scripts/start-local.mjs > .local/start.log 2>&1 &`. Wait until `.local/start.log` says "Your app is running"; an error line in the log, or nothing after five minutes: follow "When something fails".
5. **Build Now**, only if its tools are here: find the Week 21 task by `build-now.md`.
6. **Week 20 first.** `hardening.md` has a member-data item under "Still to watch", or there is no `hardening.md`: your first reply is only "Hi <first name>. Your app still has a gap between members from Week 20, so it can't go live yet. Week 20 is still open." and nothing else this session.

## 1. Session

"Hi <first name>. Last week you built epic 7: <What we built, one line>. This week is epic 8: your app live at your own address, with real payments. Here is epic 8 from your PRD:" Then up to five lines. Say "production (the live copy of your app that real members use)" and "domain (your own web address, such as yourbusiness.co.uk)" the first time. "Do you have your own domain yet?"

No domain: "You can buy one in Cloudflare, under **Domain Registration**, as the Do page shows. You pay; I never do. Tell me when it's yours."

## 2. Questions and goal

Start a new branch from the latest main, as `code-save.md` says. Up to two rounds, up to three questions a round, each with your proposal:

- The domain: the one they named.
- The live price: from Price and terms in `offer-facts.md`. If it differs from `payments.json`, the agreed price goes into `payments.json` as part of this week's app change.
- Who joins first to check it: "You, with your own email address."

Write the questions and answers to `docs/epics/epic-8/questions.md`. Then write `docs/epics/epic-8/goal.md`, up to ten lines, and show it:

```
# Epic 8: go live
## What I'll build
Your live app at <domain>, with its own hosted Supabase: nothing copied from staging or your computer.
Live payments at <price>.
The version that worked, written down, so we can go back.
## Done test
My app is live at my own address, a new member can join and use it, and production.md says how to go back.
```

"Shall I build this?" The yes starts the run. A no: ask what to change, change it, ask again.

## 3. Run

**How every live change goes.** Every hosted step is `node scripts/deploy-hosted.mjs <step> --target production`. Run a changing step first without `--yes`: it prints what it would do and changes nothing. Say that in one plain line: "I'm about to <change> on your live app. Shall I?" Wait. Only that change's yes counts; the goal's yes does not. On yes, run the same step with `--yes`. A no: stop the live steps and ask what to change. A retry is a new change and needs a new yes.

1. **Checks first.** `pnpm verify:source` (record the package audit, do not chase it) and `node scripts/journeys.mjs --target staging`. A journey failing on staging: nothing goes live. Fix it on your computer, put it on staging as Week 20 does (`--target staging`, its own yes) and run the journeys again; still failing, "Week 21 is still open."
2. **The live Stripe key.** "In Stripe, turn on live payments: it asks for your business details, your bank account and proof of who you are, and approval can take a few days. Tell me when it's done." Then `node scripts/deploy-hosted.mjs key-file --target production --name stripe`: "I've opened a file. Paste your live secret key after the equals sign, save and close the file, then tell me." Never read it out. A key pasted in the chat: "Please delete that from this chat. I'll open the file for it." and never use it.
3. **Ready?** `node scripts/deploy-hosted.mjs check --target production`. Cloudflare or the Supabase token missing: sign in as in Week 19. No live key, or Stripe not yet turned on for live payments: stop before any live change. Say what is left in one line, then "Week 21 is still open."
4. **The plan.** `node scripts/deploy-hosted.mjs plan --target production`. Say in up to four plain lines what will go live.
5. **The changes, one yes each, in this order:**
   - `create`: the live app's own hosted Supabase project, in London, apart from staging. Already recorded in `hosted.json`: say so and skip it.
   - `database`: a backup of the live data first, then the app's database changes, on the live project only.
   - `deploy`: the live app, with live payments. It sends the keys to Cloudflare's settings and deletes the key file. It ends "Your live app is running: <address>".
   - `domain --domain <domain>`: the live app at the founder's own domain (it must be in the same Cloudflare account), with sign-in and payments moved to it. It needs the live key again: open the key file as in step 2 first.
6. **The join.** "Open <your address> signed out, join as a new member and use the app. Tell me how it went." Any real payment is the founder's own, made by them; or they stop at the payment step and say so. Ask whether the sign-up email arrived. Supabase's own email sender reaches only you and your Supabase team, so real members need an email sender set up before you invite anyone: say so in one line and write it in `production.md` under Checks on the live app as still to do.
7. **The way back.** Write in `production.md` the version whose join passed. A live change that breaks the join and there is an earlier version whose join passed: "Shall I put back the version that worked?" On yes, `back --yes`, check the address answers, ask them to try the join again, and say which version is running (the script names it). No version has passed the join yet: say so; the way back is not proven, and the week stays open until a join passes.

**Screenshots.** Write `docs/epics/epic-8/steps.json` (shape: `docs/epics/example/steps.json`) with the signed-out steps only, each with `"signedOut": true`: the first page at the founder's address, Create an account with the form empty. Run `node scripts/screens.mjs --url <your address> --steps docs/epics/epic-8/steps.json --out docs/epics/epic-8/screens/`. For the steps after joining: "Please take a screenshot of the app after you joined, and of the payment step if you reached it, with no card or personal details showing, and drop them in docs/epics/epic-8/screens/. Then tell me." Look at each picture; anything with an email address, a card number or a name: ask for it again. Name them `01-<step>.png` and so on, in order, and write `screens.json` in that folder yourself (`file`, `name`, `caption` for each).

**The page.** Write `docs/epics/epic-8/page.json` (shape: `docs/epics/example/page.json`) with the live address in the sentence and one section, "How to go back" (one line naming the version). Run `node scripts/screens.mjs --page docs/epics/epic-8/page.json --out docs/week-21.html`. If you have a tool that publishes a Claude artifact, publish `docs/week-21.html` with it: that is the page link. If not, or it fails, open the file for the founder; the page link is `docs/week-21.html` on GitHub after the save.

"Here's your screenshots page." Up to three lines.

The page, in order:

1. **Hero:** "Epic 8: <app name> is live" and the address.
2. **A new member joining:** the first page, Create an account, the payment step as it happened (or "shown without paying"), the app after joining, one line under each.
3. **How to go back:** one line naming the version.
4. **The done test:** its true result ("Passed" or "Not passed yet") and the date.
5. **The checks:** the staging journeys, the live address answering, the join, with their results.
6. **What I learnt:** three lines.

Good means: the join ran this week at the founder's own address; the way back names the version.

## 4. Save

"Would you like me to save this week? Here is everything I'll save:"

- **In your vault:** `production.md` and `what-i-learnt-epic-8.md` in full; the changed `## My app` lines in `README.md`; two rows: `production.md` | My live address and how to go back, and `what-i-learnt-epic-8.md` | What I built and learnt in epic 8.
- **In your app:** the changed files in plain words, one line each, `hosted.json` (where the live app runs and its versions, no keys), `docs/epics/epic-8/`, `docs/week-21.html`, and `docs/vault.txt` if it is new.

```
# Production
## The live address
## How a change goes live   (plain words: on staging first, then your yes for each live change)
## How to go back           (the version that worked, and how Claude puts it back)
## Checks on the live app   (the join, the date)
```

```
# What I learnt: epic 8, go live
## What we built
## How it works        (plain words, no code)
## What I learnt
## What broke and how we fixed it
## Screens             (the page link)
## Next: Week 22
```

`README.md` `## My app` gains "- Live: <address>", and "- Epics done: 1, 2, 3, 4, 5, 6, 7, 8", adding 8 only if the done test passed. No key or secret in any file. Up to 40 lines a file. On yes: both saves by `code-save.md`. Only when both read back right: "Great. Saved and merged into your vault, and your app's code is saved on GitHub." with the two links.

## 5. Build Now

Only if the done test passed and both saves read back right. If its tools are here and the task was found: "Would you like me to save the screenshots page on your Week 21 task in Build Now and mark it done?" By `build-now.md`, output title "My app, live". Tools not here: "If you use Build Now, mark Epic 8: go live done there and paste this link on it: <page link>."

Then, in one line: "Your Supabase token is still in a private file in your app folder, so I can make changes with you later. Shall I delete the file? You can make a new token any time, and remove this one in Supabase's Access Tokens page." On yes: `node scripts/deploy-hosted.mjs forget --target production`, then check the file is gone.

## Close

"That's Week 21 done. Week 22: build a warm list."

Say it only when both saves are on main and the done test passed. Otherwise one line on what is left, then "Week 21 is still open."

## When something fails

- **A step waits on the founder** (an account, a key, a try on their phone): build and check what you can, then still offer the save. The page says "Not passed yet" for what waits, `what-i-learnt-epic-8.md` says what is left, and nothing is marked done.
- **Stripe not yet turned on for live payments:** stop before the first live change, say what is left, "Week 21 is still open."
- **A sign-in, a live step or the join fails:** one line naming what failed, one fix attempt (a retried live change needs its own yes; a broken join offers the way back first), then stop: "<what failed>. Ask at Saturday office hours in Everyday with this message." Nothing is marked done.
- **A save step fails:** one line naming the step and what is on GitHub now.

Keys and tokens go only into the private files the script opens, never into the chat, the vault, a page or a screenshot. Never change anything live without that change's own yes, never pay for anything, never reset the app's data, never push straight to main.
