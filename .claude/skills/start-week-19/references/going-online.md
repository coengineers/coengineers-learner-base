# Going online: older copies, and going back

## An older copy

Before your first reply, look in the app's `scripts/hosted-cloudflare.mjs` for `"bulk", "--env"`. It is not there, or there is no such file: say nothing about it and carry on.

It is there: this copy was made before 1.0.1, and its upload can never finish. End your opening with this, in place of the opening's own question:

"Before your app goes online, it needs one update. It takes about ten minutes, and the pages you built stay as they are. Shall I do that first?"

- **On yes:** in the app folder, run `git fetch https://github.com/coengineers/coengineers-learner-base.git main`. Then follow "Bring the app up to date" in `git show FETCH_HEAD:README.md`, step by step. Once it is saved, carry on with this week from the opening's own question.
- **On a no, or if the update stops:** carry on with the week on this computer. Run no online step. Each one stays open, with "the app needs its update first" as the reason.

## Going back

`node scripts/deploy-hosted.mjs back` puts back the version before. It stops, with nothing changed, when that version is from before the app moved to its own address. Then the way back is the earlier code: put it back on this computer, run the checks, and `deploy` it with its own yes.

It also stops while a move to a new address is half done. Run `domain` again to finish the move, on the yes the founder already gave for it. A new address can take a few minutes to answer.

After going back, an address change waits for the next `deploy`. The step says so.
