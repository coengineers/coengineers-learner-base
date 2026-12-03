# Harden the product in one focus block

Read `references/focus-block.md` and apply it throughout this flow.

If inputs are short, give this route where it applies. No known member issue? Claude starts from the checks. Use practice accounts. Keep passwords and secret codes in the founder’s own accounts.

**Bring:** Bring your launch record, test address, a phone and any known member issue.

The first of the two skills selected runs this whole flow. When the founder switches skills, keep the same decisions, work and approval state. A paste that says “The lab made my first draft” still starts here. A scoped app action from `app-handover.md` is the only app-only route. A new launch, check or pilot request without that scope starts in this course flow.

## Bring and check in

Use the approved app setup, dated records and Build Now hosted checks in `app-handover.md`. Use the older vault map and dated feature notes where they are the available records.

Use `on-screen.md` for all messages and pages. Use the founder’s design system, or `house-style.md` if they have none. Read the founder's `skills/product-hardener.md` if it exists and apply `make-it-yours.md`. Keep the agreed criteria and save rules.

Give the start route for a direct start using `task-rules.md`. Read the current task and Week 19 result there. Resolve the private vault with `save-rules.md`. Read the app map, product plan and Week 18 walkthrough. Read the Week 19 launch record from the verified app’s `docs/course/week-19-launch.md` or the vault’s dated launch record, using the preceding task’s verified output when it identifies the save. Check what was fixed and what was left open. Use the founder’s approved test environment with practice data.

Ask the founder to confirm the one app repo before reading it, even if the vault names it. Once confirmed, read its dated launch checks as well as the dated vault records. If an app read was denied before confirmation, try again after confirmation. Use only the history you can verify from those records when ranking risks.

Read the named draft and any matching week record under the shared earlier-file question. Start from separately checked current inputs on either paste. Do not adopt an old app claim, result, choice, price, provider or approval while waiting for the founder’s decision.

## Decisions

Use at most two decision rounds. First rank what could hurt members by severity, likelihood and reach, with security first. Then agree one fix for the highest risk and how a phone check with practice accounts will prove it. Give other issues a next step. Keep joining closed until the security, payment and member-access checks all pass. If one fails, book the next fix.

## Make and check one fix

1. Read `method.md` to review sign-in, access, data handling and payments using existing defensive checks on the founder's own test setup. Use only practice accounts. If the team has an independent review, record who reviewed it and what they actually checked. Rank by likely harm to members and show the ranking with the evidence and its gaps.
2. Use `app-handover.md` for the agreed narrow fix, regression check and course record. Include the agreed audit scope and phone steps. Use the app’s source and GitHub checks if the local environment cannot run a check, and name any check left open. Fix a failed in-scope check on the same branch before approval. When Code returns its report, verify the app change before the founder sees the approval link. If there is no code change, use the vault route below. An unread Code report leaves the route open.
3. Preview the private fix record with the issue, proposed change or deferral, expected check and any observed evidence. Keep account details and identifying data out. After verified merge, ask the founder to run the security, payment and member-access phone checks at the test address as a practice member and signed out. If all three pass, guide the founder to open joining: they switch the app’s payments to live in their own Stripe and hosting settings, then open the live address signed out, check the price shows and that joining reaches the live payment page, and stop before paying. If Stripe has not finished activating the account for live payments, keep joining closed and agree a dated return to this chat. Otherwise keep joining closed and book the next fix. Put the phone results and joining status under What happened? in Mark done.

Before writing the fix brief, copy in the audit steps from `method.md` for signs of leaked secrets, dependency issues, payment safeguards and member privacy. For an unverified concern, put two stages in the same paste. First observe the agreed sequence on the unchanged approved app using a matching existing check or the exact manual steps and practice accounts from `method.md`. If it passes or cannot run, return the evidence and leave the fix open. If no code changes, use the vault route. If it confirms the fault, make the one agreed fix and write or extend its regression check, including the second-member and signed-out cases required by the security section. Use the verified sign-out and sign-in route for shared-device checks unless an account-switch route was verified. Use “the founder” for the role and for decisions made in this chat when no name was supplied. Drop decisions you cannot attribute. Keep names and unrelated old changes out of the brief and record.

## Criteria

Show these lines and ask which pass:

- You chose one fix based on the risk to members, with security first.
- The saved change was verified on GitHub. The founder reports the post-merge security, payment and member-access phone checks in Mark done.
- The fix record shows what changed and which checks ran before the merge, with nothing private in it.

Report actual results and the remaining step for each open line. Keep working in this block while the founder can. If time runs out, say where to resume. Give draft evidence in chat. Use one GitHub approval for the agreed change. Show the Criteria, exact files, proposed output and note in the final decision round. Keep later checks open.

## Save and close

- `product/YYYY-MM-DD-fix-record.md` for the risk, decision, available evidence and open phone check.
- `weekly/YYYY-MM-DD-week-20-hardening.md` for the decision, test and any other risks still open.

Before showing either draft or preparing the approved save, check every test-history claim in both records, including ‘untested’, ‘never tested’ and claims in risk lists. Cite the exact dated record next to each claim, with its link or path, check date, environment and result. Report only the scope that record supports. If no readable dated source answers whether a check ran, name the check and write ‘not found in the records I can read’. A denied read, silence in a record or an open current check gives no result for an earlier check. Record this week's exact sequence, version, device and status separately, citing the dated result or the founder's report in this block.

In the fix record, weekly note and proposed Build Now note, keep each launch status separate. When evidence is missing, use “Test address: not verified”, “Live address: not verified”, “Current joining state: not checked”, and “Next fix: not yet booked” as applicable. Keep the decision to leave joining closed separate from its observed state. If the founder knows of no member issue, write “Member issue: unverified” and retain the agreed risk as a question.

Attribute a returned report to the founder and record exactly what it covered. A brief review with work held gives “Brief reviewed. App change, app test and revision: not reported.” Say the web handover took place only when the founder confirms it. After inserting the learning, check the exact final wording again. Save the supported insight in one sentence. Keep remarks about the address, booking, earlier checks or other people out of the learning sentence; record confirmed statuses separately. For a held Code return, write “App pull request: none reported for approval in this block” if that is what the report says. Copy the approved, separately scoped statuses into the Build Now note.

If code changes, include the course record at `docs/course/week-20-hardening.md` in the app pull request. If no code changes, use one vault pull request. Use the vault paths above only on the vault route. After the report checks, ask what the founder learned. Include their answer in the pending app course record or the same vault change before the GitHub link. Include the decisions, available evidence and open checks. While Code is pending, keep the preview and wait for its five lines before choosing the save route. Use `save-rules.md` for the same change on retry and both GitHub read-backs. Put later checks in the founder’s Mark done answers.

Name the files that matched and what is still open. After both read-backs, give the entire numbered Hand back from `task-rules.md` in order, keeping every action in step 2: switch Stripe to live, open joining, then check the live address signed out. Use it on the held route and on the all-pass route. End with the hand back’s line about next week.

## Practice

Use `scenario/practice-making-it-stronger.md` for practice under the shared focus-block rule.
