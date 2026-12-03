---
name: start-week-17
description: "Runs Week 17, Epic 4: payments and access, in Claude Code. Use for start week 17. Builds and checks payments and access in Stripe test mode and makes the screenshots page."
license: Proprietary. CoEngineers apprenticeship use only.
metadata:
  version: "3.0.0"
  week: "W17"
  course: "Ship"
  author: "CoEngineers"
---

# Week 17: Epic 4: payments and access

**Write nothing to the founder while you read or save.** One reply when the reads, or the save, are done. During a long build, a short plain progress line now and then is fine, never naming a command, branch or tool.

## Where you are

This week runs in Claude Code, in the founder's app folder. If you cannot run commands on this computer, or this folder has no `scripts/start-local.mjs`, reply with exactly this and stop:

"This week runs in Claude Code. Open the Claude desktop app, choose Code, open your app folder and type `start week 17`."

On Windows, reply only "This week runs on a Mac for now. Ask at Saturday office hours in Everyday about Windows." and stop.

Otherwise, before your first reply, read silently: `references/session-rules.md` (how you sound and what is never said; its vault search and five turns are replaced by this file), `references/code-save.md` (both saves) and, if Build Now tools are here, `references/build-now.md`.

- **Outcome:** members pay, get in, and lose access when they stop, in test mode.
- **Artifact:** a screenshots page of paying, getting in, cancelling and being locked out.
- **Vault:** `what-i-learnt-epic-4.md`, and `README.md` updated.
- **Done test:** A test card payment gives a new member access, cancelling takes it away, the page shows each step, and what-i-learnt-epic-4.md is in my vault.

The founder does not type commands or read code. You run every command and say what it did in plain words, never the command itself. Never print a key or anything in `.local/` or `.dev.vars`, and never repeat a key the founder pastes.

## Reads, before your first reply

1. **The vault.** Its address is in the app's `docs/vault.txt`. If it is missing, ask once: "Please paste your vault's address from GitHub, so I can read your plan." Wait for the answer; the address goes in `docs/vault.txt` in this week's app save. Read from main with the GitHub connector if its tools are here, otherwise with `gh` as `code-save.md` says: `prd.md` (Epic 4), `what-i-learnt-epic-3.md` (What we built), `offer-facts.md` (Price and terms), `founding-members.md` (What a yes gets), `design.md` and `README.md` (My app).
2. **The app.** `docs/epics/epic-2/` and `docs/epics/epic-3/` (their done tests), `tests/e2e/journeys/`, `docs/EXTENDING.md`, `docs/PAYMENTS.md`, `payments.json`.
3. **Docker.** Run `docker info`. If it is not running: "Open Docker Desktop, then tell me." Wait until it is running.
4. **Start the app** so it keeps running after your reply: `mkdir -p .local && nohup node scripts/start-local.mjs > .local/start.log 2>&1 &`. Wait until `.local/start.log` says "Your app is running"; an error line in the log, or nothing after five minutes: follow "When something fails".
5. **Build Now**, only if its tools are here: find the Week 17 task by `build-now.md`.

## 1. Session

"Hi <first name>. Last week you built epic 3: <What we built, one line>. This week is epic 4: payments and access. Members pay by card through Stripe and get in; when they stop, they lose access. We use test mode, so no real money moves. Here is epic 4 from your PRD:" Then up to five lines: what a member pays, what it opens, what stopping does, the done test. "Anything you'd add or change?" Up to 120 words. Say "Stripe (the service that takes card payments for your app)", "test mode (Stripe's way to try payments with test cards)" and "access (whether a member can get into the paid parts of your app)" the first time.

No `what-i-learnt-epic-3.md`: take the line from the app's `docs/epics/epic-3/goal.md`. No epic 4 in `prd.md`: "Your PRD has no epic 4 yet. In a sentence, what should paying open?"

## 2. Questions and goal

First start a new branch from the latest main, as `code-save.md` says, keeping any edits already in the folder. If `docs/vault.txt` was missing, write the vault's GitHub address there now. Ask up to two rounds, up to three questions a round, each with a proposal from the vault or app. In the first round, propose the price and how often from Price and terms in `offer-facts.md`, or the founding price in `founding-members.md` if it gives one. Use a one-off price if the PRD calls for it. Propose what paying opens and when cancelling ends access (straight away for the test). Then ask "Do you have a Stripe account?" in the second round. If they do not, say "Follow the step on the Do page to make a free Stripe account at stripe.com. Stay in test mode, where no real money moves. Tell me when you are ready." Wait. Write the questions and answers to `docs/epics/epic-4/questions.md`.

Write `docs/epics/epic-4/goal.md`, up to ten lines, and show it:

```
# Epic 4: payments and access
## What I'll build
<Price and how often in test mode, what paying opens, what cancelling closes.>
## Done test
<One sentence the founder can try on their computer.>
Epics 2 and 3 still pass.
```

"Shall I build this?" The yes starts the run. A no: ask what to change, change it, ask again.

## 3. Run

1. **The test key, by file, never the chat.** Run `node scripts/stripe-local.mjs key-file`: it opens a private file in the founder's text editor. "In Stripe, with **Test mode** on, open **Developers**, then **API keys**, and reveal the **Secret key**: it starts sk_test. Paste it after the equals sign in the file I opened, save and close the file, then tell me. It stays in your app's local settings, never on GitHub or on any page." Then `node scripts/stripe-local.mjs save-key`. It refuses a live key ("That is a live key. Nothing was saved."): "That was your live key. Please open the file again and paste the test one, starting sk_test." A key pasted in the chat: "Please delete that from this chat. I'll open the file for it." and never use it.
2. **The price.** Write `payments.json` with the agreed name, amount in pence (or the currency's smallest unit), currency and `"month"`, `"year"` or `null` for a one-off payment. Run `node scripts/stripe-local.mjs setup`: it should say the price is ready in test mode. Start `node scripts/stripe-local.mjs listen` so it keeps running after your reply: `nohup node scripts/stripe-local.mjs listen > .local/stripe.log 2>&1 &`, and wait until `.local/stripe.log` says "Forwarding Stripe test events to your app." Leave it running until the screenshots are done.
3. **Build** in small steps on that branch, following `docs/PAYMENTS.md`: Stripe's checkout started from the app's server; one webhook (the message Stripe sends when a payment or a cancel happens) whose signature is checked before anything changes; payment and access records a member can read only for themselves, written only by that webhook. A repeated message changes nothing.
4. **Tests.** Write `tests/e2e/journeys/payments.spec.ts` from the done test, with signed test events as `docs/PAYMENTS.md` shows: a payment opens access, a cancel (or a failed payment) closes it, member B gets nothing, a bad signature changes nothing. Signed events are a check on this computer only: the test skips itself when `APP_TARGET` is `staging`. Run `pnpm verify:source` (code style, types, unit tests, build, secret scan, package audit). Fix what this week's work broke and run them again once. The package audit may report problems in packages the base app came with: record them, do not chase them.
5. **Restart** with `node scripts/start-local.mjs --stop`, then start it again as in Reads step 4, so it keeps running after your reply (it reads the new settings and applies new database changes). Wait for "Your app is running" in `.local/start.log`. Run `node scripts/stripe-local.mjs check` and `node scripts/journeys.mjs`: epics 2, 3 and 4. If epics 2 or 3 now sit behind payment, their tests pay first with a signed event.
6. **The founder's try.** In a private browser window, so they are signed out: "It's running. Open http://127.0.0.1:4310, join as a new member, pay with card 4242 4242 4242 4242 (any future date, any three numbers), check you get in, then cancel." Change "get in" and "cancel" to what the founder's epic 4 opens and ends (a one-off payment: "check your order shows as paid"). "Use a new address ending in @example.test and a password of 12 or more characters. If Stripe asks for a postcode, any will do. Please take a screenshot of Stripe's page before you type the card number, and of what you see after paying, after cancelling and when you are locked out: on a Mac press Shift, Command and 4, then drag over the page." Ask how it went. Fix what they find and ask again, once. Still failing: "Not passed yet".

**Screenshots.** Write `docs/epics/epic-4/steps.json` (shape: `docs/epics/example/steps.json`) for what is on the app's own address, as the app's reviewer before paying: the price and the locked view. Stripe's own page is on Stripe's address, so the checkout, paid, cancel and locked-after-cancel pictures are the founder's own, from their try: put them in `docs/epics/epic-4/screens/` after the script's pictures, check each for a card number, an email address or a name (ask for it again if so), name them in order and add them to `screens.json` (`file`, `name`, `caption`). Run `node scripts/screens.mjs --url http://127.0.0.1:4310 --steps docs/epics/epic-4/steps.json --out docs/epics/epic-4/screens/`. Check it ends "Saved X of X screenshots" and look at each picture: no card number, no email address. It fails: "Please take a screenshot of each step and drop them in docs/epics/epic-4/screens/, then tell me." Then name them `01-<step>.png` and so on, in order, and write `screens.json` in that folder yourself (`file`, `name`, `caption` for each).

**The page.** Write `docs/epics/epic-4/page.json` (shape: `docs/epics/example/page.json`) and run `node scripts/screens.mjs --page docs/epics/epic-4/page.json --out docs/week-17.html`. If you have a tool that publishes a Claude artifact, publish `docs/week-17.html` with it: that is the page link. If not, or it fails, open the file for the founder; the page link is `docs/week-17.html` on GitHub after the save.

"Here's your screenshots page." Up to three lines.

The page, in order:

1. **Hero:** "Epic 4: payments and access" and one sentence on what happens when a member pays and cancels in test mode.
2. **The steps:** the price, Stripe's test checkout before any card number is typed, the paid view, the cancel, the locked view, one line under each. A one-off payment: the paid order, and an order whose payment did not go through, instead of the cancel and locked views.
3. **The done test:** the sentence from the goal, its true result ("Passed" or "Not passed yet") and the date.
4. **The checks:** what ran, by plain name, with the results.
5. **What I learnt:** three lines.

Good means: one test member goes from paying to in to locked out, this week, on the founder's computer; the founder's own test card payment worked too.

## 4. Save

"Would you like me to save this week? Here is everything I'll save:"

- **In your vault:** `what-i-learnt-epic-4.md` in full; the changed `## My app` line in `README.md`; its row: `what-i-learnt-epic-4.md` | What I built and learnt in epic 4.
- **In your app:** the changed files in plain words, one line each, `payments.json`, the tests, `docs/epics/epic-4/`, `docs/week-17.html`, and `docs/vault.txt` if it is new. Never `.dev.vars`.

```
# What I learnt: epic 4, payments and access
## What we built
## How it works        (plain words, no code; no key, no card detail)
## What I learnt
## What broke and how we fixed it
## Screens             (the page link)
## Next: epic 5
```

`README.md` `## My app`: "- Epics done: 1, 2, 3, 4", adding 4 only if the done test passed. Up to 40 lines a file. On yes: both saves by `code-save.md`. Only when both read back right: "Great. Saved and merged into your vault, and your app's code is saved on GitHub." with the two links.

## 5. Build Now

Only if the done test passed and both saves read back right. If the tools are here and the task was found: "Would you like me to save the screenshots page on your Week 17 task in Build Now and mark it done?" On yes, use `build-now.md` with output title "My payments and access" and the screenshots page link. Say what the task read shows.

If the tools are missing: "If you use Build Now, mark Epic 4: payments and access done there and paste this link on it: <page link>."

## Close

"That's Week 17 done. Week 18: epic 5, test every feature."

Say it only when both saves are on main and the done test passed. Otherwise one line on what is left, then "Week 17 is still open."

## When something fails

- **A step waits on the founder** (an account, a key, a try on their phone): build and check what you can, then still offer the save. The page says "Not passed yet" for what waits, `what-i-learnt-epic-4.md` says what is left, and nothing is marked done.
- **Stripe's tools fail** (the key, the price or the listener): build and test with signed test events as `docs/PAYMENTS.md` shows, say in one line what did not work, and the card try and its pictures wait: the page says "Not passed yet" for them.
- **The app will not start:** one line naming what failed, one fix attempt, then stop: "<what is wrong>. Ask at Saturday office hours in Everyday with this message."
- **The done test fails after one fix:** the page says "Not passed yet" with the date, `what-i-learnt-epic-4.md` says what is left, and nothing is marked done.
- **A save step fails:** one line naming the step and what is on GitHub now.

Never deploy, never use a live Stripe key, never reset the app's data, never push straight to main.
