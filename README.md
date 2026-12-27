# Your app starts here

This is the CoEngineers base app: a small, working app with sign-in, a home page, an account page and private files. From Week 14 you take a copy that is yours, and Claude Code builds your business on it, one epic a week, on your own computer.

You do not need to read or write code. Claude Code runs every command and asks before it changes anything. You try what it builds and say yes or no.

## 1. Take your copy (Week 14)

Your copy must be **private**, so only you can see your app's code.

1. Sign in to GitHub and open https://github.com/coengineers/coengineers-learner-base
2. Press **Use this template**, then **Create a new repository**.
3. Name it after your business, ending in `-app`, for example `chilli-community-app`.
4. Choose **Private**. Look twice: GitHub sometimes sets it to Public.
5. Press **Create repository**. Copy the address from your browser bar.

## 2. Open it in Claude Code

You need a Mac or a Windows PC with at least 8 GB of memory and 20 GB free.

1. Open the Claude desktop app. Choose **Code**, then **This computer**.
2. Pick an empty folder for your app in your home folder, not on the Desktop or in Documents, which can sync to iCloud or OneDrive.
3. Paste this, with your address in it:

> My app is a private copy on GitHub at <your address>. Sign me in to GitHub, clone it into this folder, then follow .claude/skills/start-week-14/SKILL.md.

Claude Code installs what your app needs, one at a time: Git, Python, Node, pnpm, Docker Desktop, the Supabase CLI and the GitHub CLI. Approve each step it asks about. When GitHub asks you to sign in, follow the page in your browser.

## 3. Start it

1. Open **Docker Desktop**, the program that runs your app's data, and leave it running.
2. In Claude Code, open your app's folder and type **start my app**.
3. Open the link it gives you: http://127.0.0.1:4310. Only you can open it, on this computer.
4. The first time, choose **Create an account**. Use an address ending in `@example.test` and a password of 12 or more characters.

Your work is still there the next time you type **start my app**. To stop it, type **stop my app**.

## Each week after that

1. Open Docker Desktop.
2. In Claude Code, open your app's folder and type `start week 15` (or that week's number). If Claude does not start the week, type: follow the start week 15 skill in this folder.
3. Claude reads the next epic from the plan in your vault (`prd.md`), sums it up and asks what you would add.
4. It shows you the goal: what it will build and the done test. Say yes and it builds it, checks it and starts your app.
5. Try it at the link. Claude takes screenshots of each step. If it cannot take them, it asks you to take them yourself. It makes a page from the screenshots.
6. Claude shows what it will save to your vault and your app. Say yes and it saves both to GitHub.

## Keeping your app up to date

CoEngineers improves the base app, and the instructions Claude Code follows each week. To bring both into your copy, finish and save the week you are on. Then paste this in Claude Code, with your app's folder open:

> Bring my app up to date, code as well as skills. Follow "Bring the app up to date" in the README at https://github.com/coengineers/coengineers-learner-base, not the README in my app.

Claude makes the update beside your saved app, checks it and asks you to try it. Nothing is saved until you say yes. Your brand, pages, plans and data stay as you made them. If Claude cannot tell your work from the base app's, it stops and changes nothing.

## Stuck?

Bring the one line Claude showed you to office hours.

## For developers

How the app is built, run and checked: [docs/DEVELOPING.md](docs/DEVELOPING.md) and the [documentation map](docs/README.md).

## For Claude Code

Use the words test account, test member, test data and test file when describing the app checks to the founder.

### Bring the app up to date

Run each command on its own, in the app's folder. This works in any shell, on a Mac or a Windows PC.

1. Stop the app if it is running: `node scripts/start-local.mjs --stop`.
2. `git fetch https://github.com/coengineers/coengineers-learner-base.git main`
3. `git restore --source=FETCH_HEAD -- scripts/update-app.mjs`
4. `node scripts/update-app.mjs`. It puts the update on a new branch, or stops and changes nothing. If it stops, tell the founder what it said and stop too. Never copy files in or merge by hand.
5. `pnpm install --frozen-lockfile`, then `pnpm verify:source`. If a check fails, run `git switch main` and say: "The update did not pass its checks, so your app is as it was. Bring this message to office hours." A problem in the package audit alone does not stop the update: say what it found.
6. Start the app and give the founder its link. Ask them to sign in and try the pages they built.
7. Say in plain words what changes and which files stayed as theirs. Ask "Shall I save this update?" On a no, run `git switch main`: their app is as it was.
8. On a yes, save it the way the weeks do, never straight to main: `git push -u origin HEAD`, `gh pr create`, `gh pr merge --squash --match-head-commit <the commit you pushed>`, `git switch main`, `git pull --ff-only`. Then `git diff --stat main <the update's branch>` must show nothing.
