# Saving in Claude Code

A build week saves twice on one yes: the vault and the app's code. They are separate: if one cannot finish, still make the other, then say which saved. Both go the same way as `vault-save.md`: show every file first, a new branch, one pull request, a squash merge, then read back from main. Never push straight to main. Never save before the yes. At the end of the run, always show both saves and ask for the yes, even when a step waits on the founder (an account, a key, a try on their phone): what waits is saved as "Not passed yet" and the week stays open. Never hold the save or offer it only as an option.

GitHub on this computer: `gh auth status`. Not signed in: run `gh auth login --web --clipboard` and say "Your computer isn't signed in to GitHub yet. I've opened the sign-in page. If GitHub asks for a code, paste it: it's on your clipboard. Then tell me."

## Show both saves

Your working folder `week-N/` is a new temporary folder outside the app (`session-rules.md`, "The lab check").

1. **The vault.** Write every vault file into `week-N/save/` and the current copies into `week-N/main/`, then run the preview check, as `vault-save.md` says. Show exactly what it prints: every vault file in full or as its changed lines, never a summary.
2. **The app.** In the app folder run `python3 <skill>/scripts/lab_check.py app --record week-N/app.json`. Under "In your app", show every file it lists, one a line, nothing grouped or left out.

## The vault

Before the first write, check the vault is the founder's own and private: `gh repo view <owner>/<vault> --json isPrivate,owner`. If it is not, say so in one line and write nothing.

If the GitHub connector's tools are here, save exactly by `vault-save.md`. If not, use `gh`:

1. Read: `gh api repos/<owner>/<vault>/contents/<path>` and decode the content.
2. `gh pr list --repo <owner>/<vault> --state open`. One titled "Week N:" for this week: ask as `vault-save.md` step 2 says, and reuse it or close it.
3. Clone into a new temporary folder outside the app folder: `gh repo clone <owner>/<vault> <temp>/vault`. Never inside the app.
4. `git switch -c week-NN-YYYYMMDD-HHMM` (two-digit week, UK date and time now). Copy in the files from `week-N/save/`, exactly as they are. `git add` those files only. `git commit -m "Week N: <deliverable>"`. `git push -u origin HEAD`.
5. `gh pr create --title "Week N: <deliverable>" --body "<the files>"`.
6. `gh pr merge --squash --match-head-commit <the commit you pushed>`. Then go straight on to step 7. Refused: wait five seconds and try once more. Still refused: give the pull request's link and say, word for word, as the Do page says it: "If Claude cannot finish a save on its own, it asks you to press Merge. A pull request is its suggested change, waiting for your yes; merging adds it to your vault. Open its link, press **Merge pull request**, then **Confirm merge**, and tell me." This is the only fallback: never suggest adding or editing files on GitHub yourself, or any other way to save, and never save straight to main.
7. Run `python3 <skill>/scripts/lab_check.py saved N week-N/save --repo <owner>/<vault>`. Delete the temporary vault folder.

## The app

1. Before you build: `git fetch origin`, then `git switch -c week-NN-YYYYMMDD-HHMM origin/main`. Build on that branch.
2. On yes: `git add` only the files the app check listed, and nothing else. Never `.local/`, `.dev.vars`, `node_modules/` or anything holding a key. `git commit -m "Week N: <deliverable>"`, `git push -u origin HEAD`.
3. `gh pr create` and `gh pr merge --squash --match-head-commit <sha>`, as steps 5 and 6 above.
4. `git fetch origin`, `git switch main`, `git pull --ff-only`. Then run `python3 <skill>/scripts/lab_check.py app --record week-N/app.json --after` in the app folder.

## Say what happened

Use only the words the two checks print. Both OK: "Great. Saved and merged into your vault, and <the words the app check prints on its own line>." with a link to `what-i-learnt-epic-N.md`, and to the week's page file in the app only if the app check says its code is on GitHub. Never a pull request link. Your app's code is "saved on GitHub" only when the app check says so; when its main copy is on this computer, say that. Anything else: one line for each, saying what saved and what did not, in plain words (no branches, commits, pull requests or commands). On a retry, save only the one that is missing. A step that is refused or blocked: say so in that one line and wait; never offer the founder another way to put files on GitHub.
