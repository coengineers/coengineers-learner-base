# Developing the base app

How the app is built, run and checked on your own computer. Founders on the course do not need this page: start at the [README](../README.md).

## Documentation

- [Documentation map](README.md).
- [Architecture and editable Excalidraw diagrams](architecture/001-foundation.md).
- [Branding](BRANDING.md), [adding capabilities](EXTENDING.md), and [recovery](RECOVERY.md).

## Try it locally

Install Node 22.19 or newer and Docker Desktop. Open Docker Desktop, then run this in the app folder. The command can fetch pnpm 10.33.2 and the Supabase CLI if needed.

```sh
node scripts/start-local.mjs
```

Open **http://127.0.0.1:4310**. Select **Create an account** and use an email address ending in `@example.test` and a password of at least 12 characters. Local accounts can sign in straight away. Recovery emails go to the [local inbox](http://127.0.0.1:58324).

Try adding your name, saving a file, downloading it, signing out and signing back in. Press Ctrl+C to stop the two app servers. Run the same start command to continue. To stop the app servers and the local database while keeping your data, run this.

```sh
node scripts/start-local.mjs --stop
```

The first start sets a database project ID for this folder in `supabase/config.toml`. Keep that change local. The reviewer for automated checks lives under `.local/`. Keep that folder private.

## Take screenshots

Start the app, then run the example from the app folder. Copy the two JSON files to describe your own journey.

```sh
node scripts/screens.mjs --url http://127.0.0.1:4310 --steps docs/epics/example/steps.json --out docs/epics/example/screens/
node scripts/screens.mjs --page docs/epics/example/page.json --out docs/week-example.html
```

## Understand the pieces

![How your starting point fits together](architecture/how-the-app-works.svg)

The browser shows the pages. The API checks who is asking, then calls the right application action. The database and file store check ownership again. Claude uses a separate authenticated doorway to the same app.

[Edit the architecture in Excalidraw](architecture/how-the-app-works.excalidraw) by opening the file in Excalidraw. Also see the [code boundary diagram](architecture/dependency-boundaries.svg), its [editable source](architecture/dependency-boundaries.excalidraw) and the [architecture decision](architecture/001-foundation.md).

## Your first change

Ask Claude: “Change the welcome heading in the Overview screen to ‘A new beginning’. Show me the change, run the checks and let me review it locally.”

The current overview is in `apps/web/src/features/overview/Overview.tsx`. This is a wording change and needs no database or API modification. For a new capability, follow [the extension guide](EXTENDING.md). Make one small change, verify, click through, then decide whether to keep it.

## Check your work

```sh
pnpm exec playwright install chromium firefox webkit
pnpm verify
pnpm test:e2e
node scripts/integration.mjs
node scripts/performance.mjs
```

The ten-minute performance smoke runs locally and saves its receipt under `.local/`. The integration check creates and removes one synthetic account. The browser test creates and removes a synthetic file and changes the synthetic reviewer's display name.

To deliberately erase **all local data in this project**, run this command.

```sh
pnpm db:reset --confirm-local-reset
```

This is irreversible for local data. It cannot target hosted Supabase. Save anything you want to keep first.

## A second working copy on one computer

Founders take their copy on GitHub with **Use this template** (see the [README](../README.md)). `pnpm provision` is for a developer who wants another copy on the same computer, with its own local database and ports so the two do not collide:

```sh
pnpm provision /absolute/path/to/new-folder
```

It copies the commit you have checked out (or a tag, if you name one as a second argument), with no history, settings or data, starts a fresh Git history, records where it came from in `base-version.json`, installs the locked packages and runs the doctor. It refuses a folder that already exists. See [maintenance](MAINTAINER.md) and the [cost model](../COST-MODEL.md).

## What is deliberately absent

No recipe, community, billing, customer or sales features. Every business receives this same foundation, then adds what its own plan calls for during Ship.
