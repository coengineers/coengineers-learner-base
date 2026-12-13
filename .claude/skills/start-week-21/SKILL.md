---
name: start-week-21
description: "Runs Week 21, Epic 8: go live, in Claude Code. Use for start week 21. Puts the app live at the founder's own address with live payments and a way back."
license: Proprietary. CoEngineers apprenticeship use only.
metadata:
  version: "3.0.3"
  week: "W21"
  course: "Ship"
  author: "CoEngineers"
---

# Week 21: Epic 8: go live

**Your first word in a turn comes after its reads, and your save report after the save's last check.** Text before a tool call shows to the founder as a stray message: never a note about the step you are on. During a long build, a short plain line on what now works is fine, never naming a command, file, branch or tool.

- The opening comes first, word for word; a request (Docker, the vault's address) is its last line.
- At most two rounds of up to three questions, each with your proposal.
- Follow `references/session-rules.md` and `references/code-save.md`. Run `scripts/lab_check.py` with `page`, `app` and `preview` before showing them, `before-push` on yes, `saved` and `app --after` after saving, and `close` before your last line.
- Nothing firmer than what ran: a result from this computer is "on your computer"; a check you did not see pass is "Not passed yet".
- The close line, or "Week 21 is still open.", is your last line.

## Where you are

This week runs in Claude Code, in the founder's app folder. If you cannot run commands on this computer, or this folder has no `scripts/start-local.mjs`, reply with exactly this and stop:

"This week runs in Claude Code. Open the Claude desktop app, choose Code, open your app folder and type `start week 21`."

Otherwise, before your first reply, read: `references/session-rules.md` (how you sound; its vault search and five turns are replaced by this file), `references/code-save.md` (both saves) and, if Build Now tools are here, `references/build-now.md`.

- **Outcome:** the app live at the founder's own address.
- **Artifact:** a page of screenshots of a new member joining at that address.
- **Vault:** `production.md`, `what-i-learnt-epic-8.md`, and `README.md` updated.
- **Done test:** My app is live at my own address, I can join it as a new member and use it, and production.md says how to go back.

The founder does not type commands or read code. You run every command and never name one. Never print a key or anything in `.local/`, `.dev.vars` or `.prod.vars`.

## Reads, before your first reply

1. **The vault.** Its address is in the app's `docs/vault.txt`. Not there: give the opening from what the app holds, with "Please paste your vault's address from GitHub, so I can read your plan." as its last line, then read it; the address goes in `docs/vault.txt` in this week's app save. Read from main (the GitHub connector, or `gh` as `code-save.md` says): `prd.md` (Epic 8), `what-i-learnt-epic-7.md`, `staging.md` (What runs where, How a change gets to staging), `hardening.md` (Security checks, Still to watch), `offer-facts.md` (Price and terms), `design.md`, `README.md` (My app).
2. **The app.** `docs/epics/epic-7/`, `docs/DEVELOPING.md` (Going live), `docs/RECOVERY.md` (How to go back), `hosted.json`, `payments.json`.
3. **Docker.** `docker info`, on its own. Not running: "Open Docker Desktop, then tell me." goes after the opening, as its last line.
4. **Start the app** so it keeps running after your reply: `node scripts/start-local.mjs --background`. Wait until `.local/start.log` says "Your app is running"; an error line in the log, or nothing after five minutes: follow "When something fails".
5. **Build Now**, only if its tools are here: find the Week 21 task by `build-now.md`.
6. **Week 20 first.** `hardening.md` has a member-data item under "Still to watch", or there is no `hardening.md`: your first reply is only "Hi <first name>. Your app still has a gap between members from Week 20, so it can't go live yet. Week 20 is still open." and nothing else this session. No staging address in `hosted.json`: nothing goes live this week; say so in one line after the opening, and the run builds the page from this computer and saves what is left.

## 1. Session

"Hi <first name>. Last week you built epic 7: <What we built, one line>. This week is epic 8: your app live at your own address, with real payments. Here is epic 8 from your PRD:" Then up to five lines. Say "production (the live copy of your app that real members use)" and "domain (your own web address, such as yourbusiness.co.uk)" the first time. "Do you have your own domain yet?" Then "I'd guess not yet." (or the domain a vault file or `hosted.json` names). Up to 120 words in all. Stop and wait.

No domain: "You can buy one in Cloudflare, under **Domain Registration**. It costs a few pounds a year, and Cloudflare asks for a card. You pay; I never do. Tell me when it's yours."

## 2. Questions and goal

Start a new branch from the latest main, as `code-save.md` says. Up to two rounds, up to three questions a round, each with your proposal:

- The domain: the one they named.
- The live price: from Price and terms in `offer-facts.md`. If it differs from `payments.json`, the agreed price goes into `payments.json` as part of this week's app change.
- Who joins first to check it: "You, with your own email address."
- A privacy notice and terms: "Before real members join, your app needs a privacy notice and terms. I'd write both from your vault, as two pages in your app. Right?"

Skip any already answered; the goal and "Shall I build this?" still come before you build.

Write the questions and answers to `docs/epics/epic-8/questions.md`. Then write `docs/epics/epic-8/goal.md`, up to ten lines, and show it:

```
# Epic 8: go live
## What I'll build
Your live app at <domain>, with its own hosted Supabase: nothing copied from staging or your computer.
Live payments at <price>.
The version that worked, written down, so we can go back.
<Only on their yes: A privacy notice and terms, written from your vault.>
## Done test
My app is live at my own address, I can join it as a new member and use it, and production.md says how to go back.
```

"Shall I build this?" The yes starts the run. A no: ask what to change, change it, ask again.

## 3. Run

**How every live change goes.** Every hosted step is `node scripts/deploy-hosted.mjs <step> --target production`. Run a changing step first without `--yes`: it prints what it would do and changes nothing. Then ask: "I'm about to <change> on your live app. Shall I?" Only that change's yes counts, never the goal's; on yes, run it with `--yes`. A no: stop the live steps and ask what to change. A retry needs a new yes.

**Privacy notice and terms**, on their yes, before the checks: write a `/privacy` page and a `/terms` page in the founder's brand, from `offer-facts.md`, `product.md` and what the app keeps (accounts, files, payments through Stripe, sign-up emails), with the business name and a contact email, and link both from the sign-in page. Show both in full before the save. Say once: "A UK business that keeps members' details may need to pay the ICO's data protection fee. ico.org.uk/fee tells you in a few minutes." They go live with the app.

1. **Checks first.** `pnpm verify:source` (record the package audit's summary line; do not chase it) and `node scripts/journeys.mjs --target staging`. A journey failing on staging: nothing goes live. Fix it on your computer, put it on staging as Week 20 does (`--target staging`, its own yes) and run the journeys again; still failing, nothing goes live.
2. **The live Stripe key.** "In Stripe, turn on live payments: it asks for your business details, your bank account and proof of who you are, and approval can take a few days. Tell me when it's done." Then `node scripts/deploy-hosted.mjs key-file --target production --name stripe`: "I've opened a file. Paste your live secret key after the equals sign, save and close the file, then tell me." Never read it out. A key pasted in the chat: "Please delete that from this chat. I'll open the file for it." and never use it.
3. **Ready?** `node scripts/deploy-hosted.mjs check --target production`. Cloudflare or the Supabase token missing: sign in as in Week 19. No live key, or Stripe not yet turned on for live payments: no live change.
4. **The plan.** `node scripts/deploy-hosted.mjs plan --target production`. Say in up to four lines what will go live.
5. **The changes, one yes each, in this order:**
   - `create`: the live app's own hosted Supabase project, in London, apart from staging. Already recorded in `hosted.json`: say so and skip it.
   - `database`: a backup of the live data first, then the app's database changes, on the live project only.
   - `deploy`: the live app, with live payments. It sends the keys to Cloudflare's settings and deletes the key file. It ends "Your live app is running: <address>".
   - `domain --domain <domain>`: the live app at the founder's own domain (it must be in the same Cloudflare account), with sign-in and payments moved to it. It needs the live key again: open the key file as in step 2 first.
6. **The join.** "Open <your address> signed out, join as a new member and use the app. Paying here is a real charge on your card: stop at the payment page, or pay and refund yourself in Stripe under **Payments**. Tell me how it went." Ask whether the sign-up email arrived. Supabase's own sender reaches only your Supabase team, so nobody else can finish joining until step 8.
7. **The way back.** Write in `production.md` the version whose join passed. A live change breaks the join and an earlier version's join passed: "Shall I put back the version that worked?" On yes, `back --yes`, check the address answers, ask them to try the join again, and name the version running. No version's join has passed: the way back is not proven, and the week stays open.
8. **Sign-up emails for real members**, once the live app answers at the domain. "Sign-up emails reach only you for now. Real members need them from your own address. Resend sends them: free for up to 100 a day, then from $20 a month. Shall we set it up? It takes about ten minutes." No domain yet, or a no: write "Sign-up emails: still to do" in `production.md`. On yes, one at a time:
   - "Make a free account at resend.com. Open **Domains**, press **Add domain**, type <domain> and choose the Ireland region. Press **Sign in to Cloudflare** and allow it, so it adds Resend's records to your domain (no button: add each record Resend shows in Cloudflare, under **DNS**). Tell me when Resend shows **Verified**. It can take a few minutes."
   - "Open **API Keys**, press **Create API key**, name it after your app, choose **Sending access** and your domain, press **Add** and copy the key." Then `node scripts/deploy-hosted.mjs key-file --target production --name resend`: "I've opened a file. Paste the key after the equals sign, save and close the file, then tell me." Never read it out. A key pasted in the chat: "Please delete that from this chat. I'll open the file for it." and never use it.
   - `email --from hello@<domain> --sender "<app name>" --to <the founder's own email>`, with its own yes: "I'm about to send your app's sign-up emails from hello@<domain>, through Resend, and send you one test email. Shall I?" Then ask whether it arrived, and: "Ask someone you know to join, or join again with another address of yours. The email should arrive within a minute."
   - Write the sender in `production.md` under Checks on the live app.
9. **The free plan.** Say once: "Your live app is on Supabase's free plan. If nobody opens it for a week, Supabase pauses it. Before you invite members, choose a paid Supabase plan (from $25 a month), or open your app each week and press **Restore** in Supabase if it has paused." Write it in `production.md` under Checks on the live app.

**Screenshots.** Write `docs/epics/epic-8/steps.json` (shape: `docs/epics/example/steps.json`) with the signed-out steps only, each with `"signedOut": true`: the first page at the founder's address, Create an account with the form empty. Run `node scripts/screens.mjs --url <your address> --steps docs/epics/epic-8/steps.json --out docs/epics/epic-8/screens/`. Not live yet: the same at `http://127.0.0.1:4310`, plus signed-in steps (the payment step with its price, the app in use), each captioned as on your computer. Live, for the steps after joining: "Please take a screenshot of the app after you joined, and of the payment step if you reached it, with no card or personal details showing, and drop them in docs/epics/epic-8/screens/. Then tell me." Any picture with an email address, a card number or a name: ask for it again. Name them `01-<step>.png` and so on, in order, and write `screens.json` in that folder yourself (`file`, `name`, `caption` for each).

**The page.** Write `docs/epics/epic-8/page.json` (shape: `docs/epics/example/page.json`) with the live address in the sentence and one section, "How to go back" (one line naming the version). Add `"address": "<live address>"` only when the screens were taken there. Screens from this computer: no address, and the sentence says the app is not live yet (a domain they plan, as planned). Run `node scripts/screens.mjs --page docs/epics/epic-8/page.json --out docs/week-21.html`, then the page check on it (`session-rules.md` step 1, with the fonts and colours in `design.md`); fix what it lists, as it says, in `page.json` or `screens.json` and make the page again. If you have a tool that publishes a Claude artifact, publish `docs/week-21.html` with it: that is the page link. If not, or it fails, open the file for the founder; its link is `docs/week-21.html` on GitHub, once the app check says the app's code is there.

"Here's your screenshots page." Up to three lines.

The page, in order:

1. **Hero:** "Epic 8: <app name> is live" and the address.
2. **A new member joining:** the first page, Create an account, the payment step as it happened with the agreed price (or "shown without paying"), the app after joining, one line under each.
3. **How to go back:** one line naming the version.
4. **The done test:** its true result ("Passed" or "Not passed yet") and the date.
5. **The checks:** the staging journeys, the live address answering, the join, with their results.
6. **What I learnt:** three lines.

Good means: the join ran this week at the founder's own address; the way back names the version.

## 4. Save

Prepare these files, then follow “Show both saves” in `references/code-save.md` before asking for a yes.

- **Vault files.** `production.md` and `what-i-learnt-epic-8.md` in full; the changed `## My app` lines in `README.md`; two rows: `production.md` | My live address and how to go back, and `what-i-learnt-epic-8.md` | What I built and learnt in epic 8.
- **In your app:** every file the app check lists, one a line, by name, nothing grouped, pictures included (`hosted.json`: where the live app runs and its versions, no keys).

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

`README.md` `## My app` gains "- Live: <address>", and "- Epics done: 1, 2, 3, 4, 5, 6, 7, 8", adding 8 only if the done test passed. No key or secret in any file. On yes: both saves by `code-save.md`, reported only in the words its two checks print.

## 5. Build Now

Only if the done test passed and both saves read back right. If its tools are here and the task was found: "Would you like me to save the screenshots page on your Week 21 task in Build Now and mark it done?" By `build-now.md`, output title "My app, live". Tools not here: "If you use Build Now, mark Epic 8: go live done there and paste this link on it: <page link>."

Then: "Your Supabase token is still in a private file in your app folder. I'd delete it: you can make a new one any time, and remove this one in Supabase's Access Tokens page. Shall I?" On yes: `node scripts/deploy-hosted.mjs forget --target production`, then check the file is gone.

## Close

"That's Week 21 done. Week 22: build a warm list."

Say it only when both saves are on main and the done test passed. Otherwise one line on what is left, then "Week 21 is still open."

## When something fails

- **A step waits on the founder** (a domain, an account, a key, Stripe's approval, a try on their phone): build and check what you can, make the page (from this computer if the app is not live), then still offer the save. The page says "Not passed yet" for what waits, `what-i-learnt-epic-8.md` says what is left (the email sender for real members too), and nothing is marked done.
- **A sign-in, a live step or the join fails:** one line naming what failed, one fix attempt (a retried live change needs its own yes; a broken join offers the way back first), then stop: "<what failed>. Bring this message to office hours." Nothing is marked done.
- **A save step fails:** one line naming the step and what is on GitHub now.

Keys and tokens go only into the private files the script opens, never into the chat, the vault, a page or a screenshot. Never change anything live without that change's own yes, never pay for anything, never reset the app's data, never push straight to main.
