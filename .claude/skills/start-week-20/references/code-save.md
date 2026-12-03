# Saving in Claude Code

A build week saves twice on one yes: the vault and the app's code. Both go the same way as `vault-save.md`: show every file first, a new branch, one pull request, a squash merge, then read back from main. Never push straight to main. Never save before the yes.

GitHub on this computer: `gh auth status`. Not signed in: run `gh auth login --web --clipboard` and say "Your computer isn't signed in to GitHub yet. I've opened the sign-in page. If GitHub asks for a code, paste it: it's on your clipboard. Then tell me."

## The vault

If the GitHub connector's tools are here, save exactly by `vault-save.md`. If not, use `gh`:

1. Read: `gh api repos/<owner>/<vault>/contents/<path>` and decode the content.
2. Clone into a new temporary folder outside the app folder: `gh repo clone <owner>/<vault> <temp>/vault`. Never inside the app.
3. `git switch -c week-NN-YYYYMMDD-HHMM` (two-digit week, UK date and time now). Write the files. `git add` those files only. `git commit -m "Week N: <deliverable>"`. `git push -u origin HEAD`.
4. `gh pr create --title "Week N: <deliverable>" --body "<the files>"`.
5. `gh pr merge --squash --match-head-commit <the commit you pushed>`. Refused: wait five seconds and try once more. Still refused: give the pull request's link and say "Open this link, press **Merge pull request**, then **Confirm merge**, and tell me."
6. Read back each file from main with `gh api` and compare with what you showed. Delete the temporary folder.

## The app

1. Before you build: `git fetch origin`, then `git switch -c week-NN-YYYYMMDD-HHMM origin/main`. Build on that branch.
2. On yes: `git add` only the files this week changed. Never `.local/`, `.dev.vars`, `node_modules/` or anything holding a key. `git commit -m "Week N: <deliverable>"`, `git push -u origin HEAD`.
3. `gh pr create` and `gh pr merge --squash --match-head-commit <sha>`, as steps 4 and 5 above.
4. `git fetch origin`, then check each saved file on `origin/main` matches the branch (`git diff --quiet <branch> origin/main -- <files>`). Then `git switch main` and `git pull --ff-only`.

## Say what happened

Both match: "Great. Saved and merged into your vault, and your app's code is saved on GitHub." with a link to `what-i-learnt-epic-N.md` and one to the app's change on GitHub. Anything else: one line for each repository, saying what saved and what did not. On a retry, save only the one that is missing.
