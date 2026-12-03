---
name: start-week-17
description: Builds a working app feature. Use for Payments and access, start week 17, finish my payments and access or Show V3.
license: Proprietary. CoEngineers apprenticeship use only.
metadata:
  version: "3.0.1"
  week: "W17"
  course: "Ship"
  author: "CoEngineers"
---

# Week 17: Payments and access

## Opening

1. On a fresh start, for either the current or old Build Now hand-over or a direct start, emit the full Bring line below verbatim as the first visible line of your first reply. Emit it as a standalone text block before any tool call and before any other sentence. Omit the label.

**Bring:** Bring your price, currency, what a payment buys, your phone and your founder-owned Stripe test account.

2. Then read `references/focus-block.md` and follow its opening steps. Start from the verified vault on every route. Leave earlier work unconfirmed until the founder decides if it counts.

Use `references/lab-rules.md`, `references/task-rules.md`, `references/save-rules.md`, `references/app-handover.md` and `references/feature-method.md`. Read `references/payments-method.md` for Stripe. Run the full block on a Build Now paste, direct start or “finish my payments and access”. Resume the current step if it already started. About 90 minutes in Build Now.

## Before you start

Read the verified private vault's `product/PRD.md`, `brand/DESIGN.md` and any `product/app-map.md`. Read the approved app's `docs/course/week-14-setup.md` and relevant prior records. Use the exact vault names and paths. If the app or test address is missing, follow the shared rule and prepare the brief with those checks open. Read the saved Week 13 route first. Without Go and a saved product plan, say so in one line, hold the app work and send the founder to Week 13.

## Check-in

Read the Week 16 app record and Build Now result. Check both existing journeys. If a fault affects payment or who gets in, settle it before declaring this week's work ready.

## Decisions

Use at most two rounds, only for gaps. First offer membership and pay-as-you-go, with a recommendation from the offer. Confirm the price, currency, what it buys, the member route and any by-hand grants. Then agree when access starts, how renewal and cancellation at the actual paid-through time work, or how use and expiry work, what a refund removes, and how the founder handles any by-hand step. Agree what happens to each existing way to order or obtain access, including any unpaid order: keep it, route it through Checkout or handle it by hand.

## Artifact

Real Stripe Checkout and access rules in the founder's app. Exercise payment, gaining access, using the app and losing access on the test site in Stripe test mode. Use the founder's own offer, without adding another journey. Read `references/payments-method.md` for the exact checks and provider steps.

Use `references/app-handover.md` to give Claude Code the whole build, with the agreed scope and checks. Include this Week 17 instruction in the paste: Use Stripe test-mode Checkout and an authenticated, server-verified access check. Include the agreed payment and entitlement rules, exact member copy, settings, migration order and tests from payments-method.md directly in the paste. Use test mode until Week 20 opens joining. Only the founder types secrets into the host’s secret store. Code reports the exact test webhook route and event types. After approval and test deployment, exercise Stripe Checkout end to end with a controlled account and a test payment method.

## Criteria

Show these lines and ask which pass. Report what was checked and what still needs the approved test build.

- The test payment page opens on a phone with the agreed price and offer.
- A successful Stripe test payment opens only what was bought, and a failed or unpaid attempt opens nothing.
- Repeats grant access once. Cancellation or expiry and refunds change access as agreed.
- The earlier journeys still work and the by-hand steps are written down.

## Records

Put the plan, done test, pre-approval checks and pending hosted tests into `docs/course/week-17-payments.md` on the same app branch. Keep one safe record with what changed and what waits. If the report is held or unverifiable, use the vault save route in `references/lab-rules.md`. Reuse any earlier vault plan and `weekly/` note as inputs. Keep this week's person result and later hosted checks in Build Now.

## Tasks

Use the Week 17 task. After Finish, have someone who fits open the payment page on their phone. Ask what they get and when they pay. They stop there.

## Close

After a verified app merge and test deployment, the founder pays with a Stripe test card on their phone at the test address and says what a paid and an ended member see. State which approved files matched and which hosted checks ran or remain open. The hosted results go under What happened? in Build Now. If the work runs over the block, agree a dated return to this chat and keep the open checks on the task.

On a held route, say “Press Finish” and give the dated return and open checks. On the verified app route, say “Press Finish.” Give the person step from Tasks. Say “Then press Mark done in Build Now and answer these three questions.”

- What happened?
- What did your person say?
- How did it go, from 1 to 10?

Say the task stays open until the person has seen the page and the founder marks it done. End with the hand back’s line about next week.

## If they have nothing to hand

Use `references/scenario/` for practice under the shared focus-block rule.
