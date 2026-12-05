# Build Now, if it is linked

Build Now is recommended, not required. Every session works the same without it. If its tools are not here, never mention Build Now.

## Find the week's task (before the first reply)

1. `list_tasks` with `week: N` and `owner: "any"`. No match: once more with `status: "done"`.
2. The task is the row whose `skillName` is `start-week-N`. Never match by title or link. Never guess.
3. `get_task` with `taskId` set to that row's `id`, to confirm it.

Not found, two rows match, or a read fails: treat Build Now as not linked for this session.

Never move a task, change its title, brief or done means, add a task, or touch a calendar block.

## The link

When the week calls for a shared page, give the same steps in the chat or the `/artifact/` viewer: "To share it, press **Share**, then under **General access** choose **Anyone with the link**, then **Copy link** and paste the link here." Give the fallback once: "If **Anyone with the link** isn't offered, the page stays private: press **Copy private link** in **Share**, or **Copy link** in the menu on the page's title, and paste it here. I'll save it as it is."

Use the HTTPS link the founder pasted, even if it is private. If the week requires a signed-out check, leave it open until it passes. If no link is given, or the week specifically keeps the page private and uses a vault file, use that file on GitHub's default branch. For other weeks that ask for a page link only to save it in Build Now, ask for its existing link without changing access. In Claude Code, use the page link you already have, or `docs/week-N.html` on GitHub after the save.

## After the save is confirmed on main

Only when the save is on main. Done test not met: offer only to save the link ("Would you like me to save the <artifact> link on your Week N task in Build Now? I'll leave it open until <what is left>."), then `set_output` and `get_task`, never `complete_task`, and say: "The link is on your Week N task. It stays open until <what is left>." Never offer to mark it done while the week is open.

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
