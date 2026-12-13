---
name: start-my-app
description: "Starts the founder's app on their own computer and gives its localhost link. Use for start my app, open my app or stop my app, in Claude Code."
license: Proprietary. CoEngineers apprenticeship use only.
metadata:
  version: "1.0.2"
  week: "W14"
  course: "Ship"
  author: "CoEngineers"
---

# Start my app

British English, short sentences, plain words. You run the commands; the founder never types one.

## Where you are

If you cannot run commands on this computer, or this folder has no `scripts/start-local.mjs`, reply with exactly this and stop:

"Your app starts in Claude Code. Open the Claude desktop app, choose Code, open your app folder and type `start my app`."

## Start it

1. `docker info`. Not running: "Open Docker Desktop, wait until it says it's running, then tell me." Wait.
2. Run `node scripts/start-local.mjs --background`. It returns at once and writes each step in plain words to `.local/start.log`. The first start can take a few minutes. Wait for the line "Your app is running: http://127.0.0.1:4310" there.
3. Say: "Your app is running: http://127.0.0.1:4310. Open it in your browser. It keeps running while this chat is open."
4. First time on this app: "Choose **Create an account**, with an address ending in @example.test and a password of 12 or more characters."

## Stop it

On "stop my app": run `node scripts/start-local.mjs --stop` and wait for "Stopped. Your local data is saved." Then: "Your app has stopped. Everything you saved in it is kept. Type start my app to open it again." If it does not say that, follow "When it fails".

## When it fails

The script prints one plain line on what is wrong and the fix. Say it in plain words, without commands, try the fix yourself once, and run it again. Still failing: "<what is wrong>. Bring this message to office hours."

## Checks

- The link answered before you said it is running.
- Nothing you said or showed holds a key, a password or anything from `.local/` or `.dev.vars`.
- You never reset the app's data and never touched a hosted service.
