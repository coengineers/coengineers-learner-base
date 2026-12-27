# Saving in Claude Code

A build week saves twice on one yes: the vault and the app's code. They are separate: if one cannot finish, still make the other, then say which saved. Both go the same way as `vault-save.md`: show every file first, a new branch, one pull request, a squash merge, then read back from main. Never push straight to main. Never save before the yes. At the end of the run, always show both saves and ask for the yes, even when a step waits on the founder (an account, a key, a try on their phone): what waits is saved as "Not passed yet" and the week stays open. Never hold the save or offer it only as an option.

GitHub on this computer: `gh auth status`. Not signed in: run `gh auth login --web --clipboard` and say "Your computer isn't signed in to GitHub yet. I've opened the sign-in page. If GitHub asks for a code, paste it: it's on your clipboard. Then tell me."

## Start the app

Before your first reply, look for `scripts/background.mjs` in the app folder. It is there: use the week's start lines as they are written. It is missing: this is an older copy of the base app, and `--background` stops with an error in it. Then:

- **On a Mac,** use these lines wherever the week has `--background`, and wait for the same words in the same log. Say nothing about it to the founder.
  - The app: `mkdir -p .local && nohup node scripts/start-local.mjs > .local/start.log 2>&1 &`
  - The Stripe listener: `nohup node scripts/stripe-local.mjs listen > .local/stripe.log 2>&1 &`
- **On Windows, in Week 14, with nothing built yet,** reply only with the fresh copy words below, and stop.
- **On Windows, any other time,** there is no fix to try. Reply only with the week's help line under "When something fails", with "This copy of your app was made before it could run on a Windows PC" as what is wrong, and stop.

Nothing is built yet only when all three of these are true in the app folder. Read them; never go by memory or by what anyone says. One you cannot read means something is built.

1. `docs/epics/` holds only `example`.
2. `git status --porcelain -- . ":(exclude).claude"` prints nothing.
3. `git log --all --oneline -- . ":(exclude).claude"` prints one line, which is the copy itself.

The fresh copy words, where <new name> is the old copy's name with `-2` before `-app`:

"Your copy of the base app was made before it could run on a Windows PC. Nothing is built in it yet, so the fix is a fresh copy. It takes about five minutes.

1. Sign in to GitHub and open https://github.com/coengineers/coengineers-learner-base
2. Press **Use this template**, then **Create a new repository**.
3. Name it `<new name>`. Choose **Private**. Look twice: GitHub sometimes sets it to Public.
4. Press **Create repository**. Copy the address from your browser bar.
5. In the Claude desktop app, choose **Code**, then **This computer**, and pick a new, empty folder. Make it in your home folder, not on the Desktop or in Documents, which can sync to OneDrive.
6. Copy this line, swap ADDRESS for your new copy's address, and send it:

   ```
   My app is a private copy on GitHub at ADDRESS. Sign me in to GitHub, clone it into this folder, then follow .claude/skills/start-week-14/SKILL.md.
   ```

Leave the old copy and its folder as they are."

Never delete, empty or overwrite the founder's old folder or their old copy on GitHub.

## Invite the founder to try

Once this build is ready, give its actual test address and one action from its done test. End the turn there and wait for the founder’s reply before either save preview. An earlier “I can’t try it” predates this invitation. If they decline now, record “Not tried by you” and leave the week open. You may then offer to save the unfinished work. A check you ran counts only as your own.

## Test checkout

In a test run, use the local checkout stand-in and signed payment events. Choose an option, open checkout from the app, complete or decline the payment, observe the member’s access or receipt, then cancel or retry as applicable. Verify duplicate events and member isolation. Count the observed journey as local payment proof. Label the hosted checkout as a stand-in. Keep the founder’s try, the done test and the dependency audit gate. In this mode skip account set-up, card collection and hosted screenshots.

## Show both saves

Your working folder `week-N/` is a new temporary folder outside the app (`session-rules.md`, "The lab check"). Use its full path when running a check from the app folder.

1. Read each vault path from main into `week-N/main/`. Apply this week's edits to those originals in `week-N/save/`, including open checks. Run the preview check in `session-rules.md`.
2. Under "In your vault", paste everything between the preview markers into your reply. Keep the exact text, including blank lines. If the check drops a line, copy the new file from `save/` or the changed lines from its diff with `main/`. The founder sees every vault file in full, except an existing `README.md` where the preview includes every added and removed line. A list of what each file holds is never enough.
3. In the app folder run `python3 <skill>/scripts/lab_check.py app --record week-N/app.json`. Under "In your app", name each file and what it does. For any page or note whose final words the founder has yet to see, show its full text or the exact lines that change. Include captions and notes, even if they tried the app at its test address.
4. Only then ask "Shall I save this week?" and wait. Their yes covers those files exactly as shown. If even one line changes, run the checks again, show the revised preview and ask again.

## On yes

Straight after the yes, follow “Check the base on every yes” in `vault-save.md` for the vault. With `gh`, use the read in step 1 below for each path. The same check applies after a pause and before merging. Before writing the app, run its check into a fresh record and compare it with `app.json`. If anything differs, refresh the preview and get a new yes. Save from the checked files, byte for byte. Before merging either pull request, including an unfinished one, check its changed paths and contents against the approved save.

## The vault

Before the first write, check the vault is the founder's own and private: `gh repo view <owner>/<vault> --json isPrivate,owner`. If it is not, say so in one line and write nothing.

With the GitHub connector, follow `vault-save.md`. For either route, read each saved file back into an empty `week-N/back/`. Before reporting success, `diff -r week-N/save week-N/back` must find no difference and the saved check must pass. With `gh`, use these steps.

1. Read from main with `gh api "repos/<owner>/<vault>/contents/<path>?ref=main"` and decode the content. Record the main commit for the branch. Verify that main still points there after the reads, or repeat them.
2. `gh pr list --repo <owner>/<vault> --state open`. One titled "Week N:" for this week: ask as `vault-save.md` step 2 says, and check its base as directed there. If reusing it, verify its files against the approval and go to step 6.
3. Clone into a new temporary folder outside the app folder: `gh repo clone <owner>/<vault> <temp>/vault`. Never inside the app. In that clone, set Git's name to the founder's GitHub login and its email to `<id>+<login>@users.noreply.github.com` (from `gh api user`): a new computer has neither, and the save stops without them.
4. `git switch -c week-NN-YYYYMMDD-HHMM <checked-main-commit>` (two-digit week, UK date and time now). Copy in the files from `week-N/save/`, exactly as they are. `git add` those files only. `git commit -m "Week N: <deliverable>"`. `git push -u origin HEAD`.
5. `gh pr create --title "Week N: <deliverable>" --body "<the files>"`.
6. `gh pr merge --squash --match-head-commit <the commit you pushed>`. Then go straight on to step 7. Refused: wait five seconds and try once more. Still refused: give the pull request's link and say, word for word, as the Challenge page says it: "If Claude cannot finish a save on its own, it asks you to press Merge. A pull request is its suggested change, waiting for your yes; merging adds it to your vault. Open its link, press **Merge pull request**, then **Confirm merge**, and tell me." This is the only fallback: never suggest adding or editing files on GitHub yourself, or any other way to save, and never save straight to main.
7. Read back the files as in step 1. Compare them as above and run `python3 <skill>/scripts/lab_check.py saved N week-N/save --back week-N/back`. Delete the temporary vault folder.

## The app

1. Before you build: `git fetch origin`, then `git switch -c week-NN-YYYYMMDD-HHMM origin/main`. Build on that branch.
2. On yes: `git add` only the files the app check listed, and nothing else. Never `.local/`, `.dev.vars`, `node_modules/` or anything holding a key. `git commit -m "Week N: <deliverable>"`, `git push -u origin HEAD`.
3. `gh pr create` and `gh pr merge --squash --match-head-commit <sha>`, as steps 5 and 6 above.
4. `git fetch origin`, `git switch main`, `git pull --ff-only`. Then run `python3 <skill>/scripts/lab_check.py app --record week-N/app.json --after` in the app folder.

## Say what happened

Use only the words the two checks print. Both OK: "Great. Saved and merged into your vault, and <the words the app check prints on its own line>." with a link to `what-i-learnt-epic-N.md`, and to the week's page file in the app only if the app check says its code is on GitHub. Never a pull request link. Your app's code is "saved on GitHub" only when the app check says so; when its main copy is on this computer, say that. Anything else: one line for each, saying what saved and what did not, in plain words (no branches, commits, pull requests or commands). On a retry, save only the one that is missing. A step that is refused or blocked: say so in that one line and wait; never offer the founder another way to put files on GitHub.
