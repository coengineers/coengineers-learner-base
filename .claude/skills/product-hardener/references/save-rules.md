# One Week 20 save on GitHub

Run **Before writing any file** and **Attempt the approved GitHub change** in `focus-block.md` at this save step. Those gates also apply to retries and amendments.

For dated files and change names, use the actual work date. Show only resolved paths and names. Ask where a new file belongs if the vault layout is unclear.

If code changes, include the course record at `docs/course/week-20-hardening.md` in the app pull request. If no code changes, use one vault pull request. Use the vault discovery below only for that route. Verify the selected repository and its default branch. For the app route, use the app in the founder’s scoped Code brief. Reuse the one app change returned by Claude Code. Keep any correction on that pending change and compare all approved files before and after merge. If the route or change cannot be verified, keep the preview and leave the save open. Put later checks in Mark done.

## Find and read the vault

- Use the vault already given in the handover, account context or this chat. In Claude Code or with a local clone, take its owner and repo from the GitHub remote. Parse the remote inside the command and return only owner and repo. Discard any embedded credentials. If the supplied vault and clone disagree, resolve the intended vault before any write.
- In Claude Code or with a local clone, use git and gh. In the Claude app without a clone, use the GitHub connector. With a supplied private GitHub link and git and gh available, clone it if needed. Check tools and access before asking for a link. Search only in the owner or organisation already approved by the founder, match the full name and business, and exclude archived repos. Ask for the private link only if the vault cannot be resolved. Never list signed-in accounts. Keep credentials, raw remote URLs and diagnostics out of chat and records.
- Verify the vault is active and private, and read its default branch from GitHub metadata. With the CLI, use `gh repo view OWNER/REPO --json nameWithOwner,visibility,isArchived,defaultBranchRef` on that repo only. Read its current notes from the verified default branch. Use the vault's actual folders, file names and headings, including Business Snapshot where that is the title. Use its existing weekly folder, such as `reflection/` or `weekly/`. If unclear, use its index and existing notes to find the agreed place. Continue the work in chat if neither route can write. Local files are previews. Name the GitHub step still open.

## Prepare the vault change when no code changes

1. Show the complete proposed set with the Criteria, output and note in the final decision round. Use that yes to prepare the save. Save the final Markdown record and weekly note together, with any additional records named by the week's flow in the same change. Use the source's exact spelling, punctuation, line endings and final newline when an original file is in scope. Keep its date, title and interpretation outside it. Check unchanged source bytes with `python scripts/source_fingerprint.py` or a Git blob SHA. If the connector changes those bytes, use normal file upload on the same branch and verify it before approval.
2. Find an existing change by the task, date, agreed records and branch or link in context. Reuse its branch for partial work and retries. Use a new named Week 20 branch from the verified default branch for a new run. A prior draft or older approved change is evidence, not proof this run is finished. Ask once if it is unclear which record belongs to this focus block. For the matching approved finish, use its change and go straight to post-approval read-back. The person step creates no further vault save.
3. **Connector.** Write only the reviewed paths to the branch. Read the current SHA before updating an existing file. Verify the full contents or stored blob SHA on GitHub's head branch before opening the pull request.
4. **Git and gh.** Work on the fetched default branch or matching pending branch in an isolated checkout. Preserve the founder's local work. Stage precisely the reviewed paths with `git add --`, check the diff, commit and push to the named branch on the verified vault remote. Verify the head branch on GitHub before opening the pull request. Never push to the default branch or approve the change.

## Read back before approval

Read each complete agreed file from the GitHub head branch. Compare with the exact version reviewed. Use the connector's full contents or stored Git blob SHA. With git and gh, compare the stored blob SHA from `gh api --method GET "repos/OWNER/REPO/contents/PATH" -f ref=HEAD --jq .sha` with `git hash-object --no-filters -- REVIEWED_FILE`. Compare every file, including the weekly note. A preview or list of names cannot pass. Check the GitHub diff is exactly the agreed set. If a read fails or a file differs, repair the same change and repeat all comparisons before offering approval.

Reuse the existing pull request or open one with the connector. For the Week 20 vault record in the CLI, substitute the verified owner and repo, default branch and review branch in this exact standalone command:

```sh
gh pr create --repo OWNER/REPO --base DEFAULT --head BRANCH --title "Week 20 fix record" --body "Review the fix record and weekly note."
```

Run it on its own, without changing directories in the command or rewriting the title and body. If the shell rejects an earlier attempt, check whether the pull request already exists and retry once in this standalone form. If opening still fails, try the other available route on the same branch and report the actual blocker. Once everything matches, name the files you read and give the verified link “Open your change”. Say “Read it. If it is right, press Merge pull request, then Confirm merge. Then tell me it is saved.” Guide the founder to confirm if GitHub asks. Only the founder approves.

## Read back after approval

Confirm that GitHub merged the change into the verified default branch. Read and compare every agreed file again, from GitHub's default branch, with the reviewed contents or stored blob SHA. On a resumed run, use the approved pull request's head revision to retrieve the reviewed files. Open the deliverable link if the record has one. Say it is saved only when each file matches. Name the files read and any checks still open. If a file differs or cannot be read, keep the save unverified. Reuse the approved change to investigate. Keep what the person said in Build Now.
