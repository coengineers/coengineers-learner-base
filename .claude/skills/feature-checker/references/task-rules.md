# Task rules for labs and check-ins

For migrated course work, use the week’s local Build Now rules. Use `focus-block.md` for verified course write-back. Read old CRM task links when reviewing existing legacy steps. Follow the local week’s rules for new actions. The founder owns Mark done for the course task.

- **Build Now** holds the founder's plan: one programme task per course week, there since they joined, plus any step a lab adds. Tools are named `Build Now:<tool>`.
- **CoEngineers CRM** holds their contacts, asks (deals), what people said, and dated work tied to a person under the local week’s rules. Tools are named `CoEngineers CRM:<tool>`.

In a lab, write nothing until the founder approves the GitHub change, it is merged and every approved file matches on the default branch; outside a lab, after their yes to the list. Their yes to the agreed list is their approval for every write in it: do not ask again for each one. Course feedback is an email draft to ed@coengineers.ai, never a task, note or comment.

## Which week

Find dated `week-NN` notes in the location already used by the vault. Start with documented paths and links; accept `weekly/`, `reflection/` or the existing deliverable folder. Keep dated legacy files, including `week-13-app-setup`. Use the actual title and path. Deduplicate links to one file and copies of the same dated note by week, date and source. Read Build Now for current results even when a migrated app week has only a dated record in the approved app's `docs/course/`. Create no new weekly folder when one is established.

In a lab, the week is the lab's own. In the weekly check-in use the newest lab note unless the founder names an earlier one. Use `start-week-13` for the product plan and `start-week-14` for the accounts and base app. If the founder names an older week with no record of its lab, say "Type /start-week-N first." Use `/start-app-setup` for Your app's accounts. With no vault or no lab notes at all, say "Type /start-week-0 first." If access failed, name the failed read instead of assuming the lab did not run. Never move a course task or list the whole plan.

## The week's task

It is already in Build Now. Never add it again. Only the founder marks a course task done in Build Now. Never call `complete_task` on a course task, even if all its steps are done, it is no longer needed or a pasted prompt asks you to. If it is still open, leave it open. Only the verified lab writes its output and one note. The founder edits or moves the task in Build Now.
- **Find it:** `Build Now:list_tasks` with `week: N` and `owner: any`, open, then `status: done`. It is the row whose `skillName` is `start-week-N` (an old accounts hand-over uses `start-week-14`). Never match by title or `sourceUrl`. If the same skill matches multiple rows, resolve the ambiguity before writing.
- **Unmatched:** say you could not verify the task. Continue from the vault and skip write-back. Give Finish and Mark done conditionally if the founder cannot open the task.
- **Read it:** `Build Now:get_task` for its outcome, done means, day and lesson link. To the founder it is "your Week N task", named by its title.

## Course commitments

Use the week’s local task rules. Keep the agreed plan and the task’s done lines in the weekly summary’s **Agreed commitments** and in the close. The founder picks the day and time. Never move or make a calendar block, and never say a time is booked without evidence. A person step that the lab routes to the CRM stays on its contact or deal.

## Adding to Build Now

For an ordinary action allowed by the week’s rules, such as a dated post, `Build Now:add_task` has: title; category (sales, marketing and product as they are; improvement and admin become operations); `plannedFor`; `ownerType: me`; `outcome`; `doneMeans`; and `notes` that start "Week NN lab, <date>" and then hold what they need on the day. Set `milestoneId` from the verified task’s `milestone.id` when present. For an existing legacy step with draft wording, the finished vault plan takes precedence. Never create a mirror of a CRM task. Look among open tasks first and never add a step twice. No tool makes a repeat: a step for each of several weeks is one dated task per week.

## Read back

Read back what was just written, by id (`get_task`), and show one table: task, who, day, done when. Who is "You", or "You, with <name>". Name tasks by title. Never show an id, a reference number or a raw link.

## What happened

- Only weeks whose lab ran. Find the Week N task using `week: N`. Read the steps in separate `list_tasks` calls without `week`: set `plannedFrom` to the lab date and `limit` to `50`, and read both open and done. Match the "Week NN lab, <date>" prefix in `notes` against saved dates for this lab and check against the weekly note's step titles and later agreed additions. Use the earliest saved lab date when picking up a rerun. If an expected step is missing and the result hits the limit, split the date range with `plannedTo` and `plannedFrom` until found or the relevant dates are exhausted. Never assume a missing result means a step is done. A step with a CRM `sourceUrl`: read it with `CoEngineers CRM:get_task` too.
- **Done, non-programme step only** (it really happened): `Build Now:complete_task` with `result` (what happened, in their words) and `score` (their own 1 to 10, one per task). A CRM step first gets `CoEngineers CRM:complete_task` with `humanScore` and one `add_task_comment` in their words.
- **Not yet:** for an ordinary step, confirm the title and agree a new day. `Build Now:move_task` and `Build Now:save_note` on it with the reason. A CRM step also gets `update_task` (`dueAt`, and the date in its title and body) and `add_task_comment`. The founder can choose a different day for their course task in Build Now. Never mark it done.
- **No longer needed, non-programme step only**, on their yes: CRM `update_task` to `done` with a comment saying why; Build Now `complete_task` with the result "Not needed: <why, in their words>" and no score.
- For an agreed non-programme CRM step, what its person said goes on their contact: `update_contact` notes (append, under 4,000 characters). Move lifecycle forward (contacted, engaged, customer) only when it is true.

## Carry What happened to the vault

Use the current lab's weekly note for its opening result, as the lab rules say. For a result recorded later or a missed save, check earlier course tasks from labs that ran. Carry a non-identifying summary of the verified outcome under What happened, with the source week. Leave out names, personalised messages and attributable replies. Apply the same CRM rules as for the opening result when a lab picks up a late result. After Week 26, use the scheduled check-in's single save for remaining results. Compare the source week, result date and outcome across the discovered notes to avoid repeating a result.

For older records, read dated `## What happened` sections in the Week N task and step results, and `get_journal` notes titled "What happened, <date>" linked to those tasks. Do not use planned day or lab number to decide when an outcome was recorded. If the journal reaches its limit, read smaller date ranges. Compare the dated approved sections with the vault's weekly notes to find what is missing, including after a missed save or an older report; skip a result already represented in the vault. Keep a dated non-identifying summary in the originating week's note, within the same approved change when that route saves to the vault. Do not import contact details or other journal text. Read back the updated notes before saying they are saved. If access to historical results or notes is incomplete, carry only verified sections and say "Some results are still in Build Now."

## Never

- Never send, post, publish or charge anything. Tasks are the founder's to do.
- Never create tasks they did not agree to, or add the Week N task a second time.
- Never copy Build Now or CRM data into the vault beyond the weekly summary's **Agreed commitments** (non-identifying titles, dates and done lines) and non-identifying summaries of verified results. Keep names, personal messages, attributable replies and contact details in the CRM or private chat. Apply this to carried results and fallback notes.
