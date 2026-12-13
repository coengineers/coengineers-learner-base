# Saving to the vault

One save a session, on the founder's yes. Never save before the yes. Never write to main directly. The lab check in `session-rules.md` runs before the save is shown and after it is merged.

## Show it first

Show it at the end of the build turn, every time, even when the week cannot finish today: gaps go in the file marked as still open. In Weeks 7, 8, 9 and 12 it waits for the page's link, as `session-rules.md` says.

1. Read each proposed path from main into a clean `week-N/main/`. Leave a path absent only if GitHub confirms it is missing. Build each file in `week-N/save/` from that text plus this week's edits. Never reconstruct a file from memory or the template. Keep the README heading, one line and every earlier row, apart from the exact edits the week asks for.
2. Run the preview check. Fix what it lists until it prints PREVIEW OK.
3. Say the week's save line, for example: "Would you like me to save the key points to your vault? Here is everything I'll save:" Then paste what the check printed between its marker lines, exactly: every vault file in full, except an existing `README.md` where every added and removed line is shown. Never a summary of a file in place of the file. Show SVG text in full. Display each supplied raster image in full with its file name and fingerprint.

What goes in the files:

- `README.md`: the row or rows you add or change under "## What is in this vault", in the words the week's file gives. Keep every other line and the order of the rows as they are; new rows go at the end.
- The artifact's link, if the founder gave one, inside the week's file. No link given: leave that line out, unless the file has a Link section, which then says "Not given yet".
- Up to 40 lines a file, unless the week's file says otherwise. Every line is the founder's own words, a fact from the vault, or a choice they said yes to in this chat, no firmer than they said it (`session-rules.md`, "Nothing firmer than the founder said"). A count or date is only what they said.

On no: ask once what to change. A change: change the files in `save/`, run the preview check again, show it again and wait for a yes. No change wanted: "We can leave it there for now." Save nothing.

## Check the base on every yes

1. Straight after the yes, before creating a branch or pushing, read every path in `save/` from the vault's main branch again. Use `get_file_contents` with an explicit ref. Put the decoded files in a newly emptied `week-N/current/`. For a confirmed missing path leave it absent. If a read fails, stop the save.
2. Run `python3 <skill>/scripts/lab_check.py before-push N week-N/save --current week-N/current`. Only BASE OK permits the write. If a path changed, appeared or disappeared, stop. Say what changed in the vault. Replace the preview's originals with the fresh reads and apply only this week's edits to them. Run the preview again, show the revised lines and wait for a fresh yes. Start at step 1 on that yes.
3. Use a branch based on the main revision you checked. Check its starting files against the same preview before pushing. If a permission prompt paused the save, repeat the main read and check before continuing. Discard a stale pending push. An old branch or an earlier yes cannot stand in for these checks.

## On yes

Make every call in steps 1 to 8 first, with no text in between: any text before a call shows to the founder as a stray message. Then give the one report below. Use the GitHub tools, in this order:

1. Follow "Check the base on every yes" above.
2. `list_pull_requests` (state open). If one is titled "Week N:" for this week, say in one line what is in it and ask: "There's an unfinished save from before. Shall I use it, or close it and start fresh?" Use it: check its original files at the common ancestor with main against the preview base, then go to step 6. If its base is stale, use a fresh branch for the revised save. Fresh: close it with `update_pull_request` (state closed), then go on. Open pull requests for other weeks: say nothing about them.
3. `create_branch` named `week-NN-YYYYMMDD-HHMM` (two-digit week, UK date and time now) from the default branch.
4. `push_files` to that branch: every file in `save/`, exactly as it is there, in one commit, message "Week N: <deliverable>". Nothing that was not shown.
5. `create_pull_request`: title "Week N: <deliverable>", from that branch into the default branch, body listing the files.
6. For a new or unfinished pull request, check its changed paths and contents against the preview. Repeat the main read and base check before merging or retrying. On a match, use `merge_pull_request` with `squash` and the checked head commit as `expectedHeadSha` when the tool takes it. Refused: wait five seconds and try once more. Then go straight on to step 7.
7. `get_file_contents` from the default branch for every file you saved. Write each into `week-N/back/`, at the same path, exactly as it came back.
8. Run the saved check against the complete files. The README read back from main must match the approved copy, including its heading, one line and every earlier row. Only then report success.

## Say what happened

- The saved check prints SAVED OK: "Great. Saved and merged into your vault on GitHub." Then a link to each file. Nothing about how you checked.
- The merge was refused twice, or the merge tool is missing or blocked: give the pull request's link and say, word for word, as the Challenge page says it: "If Claude cannot finish a save on its own, it asks you to press Merge. A pull request is its suggested change, waiting for your yes; merging adds it to your vault. Open its link, press **Merge pull request**, then **Confirm merge**, and tell me." When they say it is merged, do steps 7 and 8 and report. This is the only fallback: never suggest adding or editing files on GitHub yourself, or any other way to save.
- The saved check prints NOT SAVED AS SHOWN, or anything else failed: one line naming which file or step, and what is on GitHub now. The week stays open. Never claim more than the check printed.

Claude may ask the founder for permission each time a GitHub tool runs. If they ask, say: "Press **Always allow**. If you only see **Allow once**, press that each time I ask. I'll still show you every save and wait for your yes."

## README.md

Every save adds or updates each saved file's row in the table under "## What is in this vault": `| file name | what it holds |`. Keep every other line as it is. Keep the rows in the order the files were first saved.

## Never in the vault

A person's name, email, phone number or address. Passwords, keys or codes. Whole copies of other apps' data.
