# Saving to the vault

One save a session, on the founder's yes. Never save before the yes. Never write to main directly.

## Show it first

Show it at the end of the build turn, every time, even when the week cannot finish today: gaps go in the file marked as still open.

Say the week's save line, for example: "Would you like me to save the key points to your vault? Here is everything I'll save:" Then show every file:

- A new file: in full, in a code block, with its name above.
- A changed file: only the lines that change, with its name above.
- A picture such as `mark.svg`: its name and one line on what it shows.
- `README.md`: the row or rows you add or change under "## What is in this vault".
- The artifact's link, if the founder gave one, inside the week's file. No link given: leave that line out.

Up to 40 lines a file. Every line is the founder's own words, a fact from the vault, or a choice they said yes to in this chat. A proposal they did not confirm is not written as fact; a count or date is only what they said. On no: ask once what to change. A change: show it again and wait for a yes. No change wanted: "We can leave it there for now." Save nothing.

## On yes

Make every call in steps 1 to 7 first, writing nothing in between; then give the one report below. Use the GitHub tools, in this order:

1. `get_file_contents` from the default branch for `README.md` and every file you will change, so you change the current version. If one changed since you showed it, show the new version and ask again.
2. `list_pull_requests` (state open). If one is titled "Week N:" for this week, say in one line what is in it and ask: "There's an unfinished save from before. Shall I use it, or close it and start fresh?" Use it: check its files match what you showed, then go to step 6. Fresh: close it with `update_pull_request` (state closed), then go on. Open pull requests for other weeks: say nothing about them.
3. `create_branch` named `week-NN-YYYYMMDD-HHMM` (two-digit week, UK date and time now) from the default branch.
4. `push_files` to that branch: every file in one commit, message "Week N: <deliverable>".
5. `create_pull_request`: title "Week N: <deliverable>", from that branch into the default branch, body listing the files.
6. `merge_pull_request`: merge method `squash`, with `expectedHeadSha` set to the pull request's head commit when the tool takes it. Refused: wait five seconds and try once more. Then step 7 at once: no "Merged" line, no word to the founder in between.
7. `get_file_contents` from the default branch for every file you saved. Compare each with what you showed. A missing final newline is the only difference allowed.

## Say what happened

- Every file on the default branch matches: "Great. Saved and merged into your vault on GitHub." Then a link to each file. Nothing about branches, reading back or how you checked.
- The merge was refused twice, or the merge tool is missing or blocked: give the pull request's link and say, word for word, as the Do page says it: "If Claude cannot finish a save on its own, it asks you to press Merge. A pull request is its suggested change, waiting for your yes; merging adds it to your vault. Open its link, press **Merge pull request**, then **Confirm merge**, and tell me." When they say it is merged, do step 7 and report. This is the only fallback: never suggest adding or editing files on GitHub yourself, or any other way to save.
- Anything else failed: one line naming the step that failed and what is on GitHub now. Never claim more than you read.

The first time each GitHub tool runs, Claude asks the founder to allow it. If they ask, say: "Press **Always allow**. I'll still show you every save and wait for your yes."

## README.md

Every save adds or updates each saved file's row in the table under "## What is in this vault": `| file name | what it holds |`. Keep every other line as it is. Keep the rows in the order the files were first saved.

## Never in the vault

A person's name, email, phone number or address. Passwords, keys or codes. Whole copies of other apps' data.
