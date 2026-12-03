# Build Now, if it is linked

Build Now is recommended, not required. Every session works the same without it. If its tools are not here, never mention Build Now.

## Find the week's task (silently, before the first reply)

1. `list_tasks` with `week: N` and `owner: "any"`. No match: once more with `status: "done"`.
2. The task is the row whose `skillName` is `start-week-N`. Never match by title or link. Never guess.
3. `get_task` with `taskId` set to that row's `id`, to confirm it.

Not found, two rows match, or a read fails: treat Build Now as not linked for this session.

Never move a task, change its title, brief or done means, add a task, or touch a calendar block.

## The link

At the build turn, if the task was found: "To save it in Build Now later, copy this page's link and paste it here." The link must start with `https://`. No link given, or a week whose page stays private: use the week's vault file on GitHub, from the default branch, instead. In Claude Code you already have the page's link (the published page, or `docs/week-N.html` on GitHub after the save): use it and do not ask for one.

## After the save is confirmed on main

Only when the save is on main and the done test is met. Done test not met: offer only to save the link ("Would you like me to save the <artifact> link on your Week N task in Build Now? I'll leave it open until <what is left>."), then `set_output` and `get_task`, never `complete_task`.

Ask the week's line: "Would you like me to save the <artifact> link on your Week N task in Build Now and mark it done?"

On yes:

1. `set_output` with `taskId`, `title` (the artifact's name) and `url` (the link). If it fails, skip step 2.
2. `complete_task` with `taskId` and `result`, one line: "<Artifact> made. Link: <link>. Saved in my vault: <vault file link>."
3. `get_task` with `taskId`, always, even when `complete_task` returned the task. Read the output link and whether it is done.

Say only what that `get_task` read shows:

- Link on the task and done: "The link is on your Week N task and it is marked done."
- Link on the task, not done: "The link is on your Week N task. Build Now would not let me mark it done: press **Mark done** on the task."
- Already done before you started: "Your Week N task was already marked done." Then say whether the link is on it.
- Link not on the task: "I couldn't save the link in Build Now. Paste it on your Week N task yourself: <link>."
- The read fails: "I couldn't check your Week N task. Open it to see its link and whether it is done."

On no: carry on to the close.
