# Developing the base app

How the app is built, run and checked on your own computer. Start at the [README](../README.md) to run your app for the first time.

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

The first start sets this folder's database project ID in `supabase/config.toml` and marks the file `skip-worktree` in Git to keep the change out of commits. The two test members live under `.local/`. Keep that folder private.

## Take screenshots

Start the app, then run the example from the app folder. Copy the JSON files to describe your own journey. Use `page-sections.json` as a guide for showing pictures from two folders and adding notes below them.

```sh
node scripts/screens.mjs --url http://127.0.0.1:4310 --steps docs/epics/example/steps.json --out docs/epics/example/screens/
node scripts/screens.mjs --page docs/epics/example/page.json --out docs/week-example.html
```

For the page that shows both members, take the second set of pictures and build the page.

```sh
node scripts/screens.mjs --url http://127.0.0.1:4310 --member b --steps docs/epics/example/steps.json --out docs/epics/example/screens-b/
node scripts/screens.mjs --page docs/epics/example/page-sections.json --out docs/week-example-members.html
```

When the pictures come from staging or your live app, add that address to `page.json`, for example `"address": "https://www.example.com"`. The page shows it in an address bar above each picture.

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

The ten-minute performance smoke runs locally and saves its receipt under `.local/`. The integration check creates and removes one test account. The browser test creates and removes a test file and changes the test member's display name.

To deliberately erase **all local data in this project**, run this command.

```sh
pnpm db:reset --confirm-local-reset
```

This is irreversible for local data. It cannot target hosted Supabase. Save anything you want to keep first.

## Staging

Staging is a copy online for you to try before you invite customers. It uses its own database and Stripe test mode. Open the staging address and create an account with your own email address. Confirm it from your inbox before you sign in. Use test data here.

1. In Cloudflare, open **Workers & Pages** and choose a name for your free address. Then tell Claude Code the name. Claude Code saves it in `workersDevSubdomain` in `hosted.json`.
2. On the Cloudflare sign-in page, press **Allow**. Make a personal access token in your Supabase account. Paste it into the file Claude Code opens, then save and close it. Claude Code uses your Supabase organisation automatically if you have one. If you have several, choose the one that should own the app. Claude Code saves the short name shown in Supabase as `supabaseOrganisation` in `hosted.json`.
3. Claude Code shows what it will do in the plan. On your yes, it makes the staging database, applies the app's database changes, puts the app online and prepares two test members.
4. Sign in with your own account and try your journey. If the confirmation email does not arrive, ask Claude Code to check the email sender settings in Supabase. Ask Claude Code to run the member and speed checks and try the journeys again.

Claude Code runs these commands.

```sh
node scripts/deploy-hosted.mjs login --target staging
node scripts/deploy-hosted.mjs key-file --target staging --name supabase-token
node scripts/deploy-hosted.mjs check --target staging
node scripts/deploy-hosted.mjs plan --target staging
node scripts/deploy-hosted.mjs create --target staging --yes
node scripts/deploy-hosted.mjs database --target staging --yes
node scripts/deploy-hosted.mjs deploy --target staging --yes
node scripts/deploy-hosted.mjs members --target staging --yes
node scripts/journeys.mjs --target staging
node scripts/member-check.mjs --target staging
node scripts/performance.mjs --target staging
```

If an update breaks a journey, ask Claude Code to put back the previous staging version. Check the same journey again.

```sh
node scripts/deploy-hosted.mjs back --target staging --yes
```

## Going live

Go live after you have tried the staging journeys. The live app gets its own database and, if you take payments, your live Stripe settings. Keep your staging accounts and test data on staging.

1. If your app has a `payments.json` file, open the live Stripe key file. Paste your live key after the equals sign, save it and close the editor. Claude Code checks that Stripe has enabled live payments on your account.
2. Claude Code checks the sign-ins and shows the live plan. On your yes, it makes the live database. Before applying database changes, it saves a private backup on your computer. When it deploys the app, it sends the payment settings to Cloudflare and removes the live key file. On a later deploy, open it and paste the key again.
3. Put your domain in the same Cloudflare account. Ask Claude Code to connect the app to it. If payments are in use, open the live key file again so Claude Code can move the webhook to the new address. The app returns people to the new address when they confirm their email or reset a password.
4. Set up an email sender in Supabase before inviting customers. Try sign-up, email confirmation, password recovery and sign-in on your own address. If you take payments, check the live price and webhook in Stripe before inviting anyone. [Hosted email sign-in](MAINTAINER.md#hosted-email-sign-in)

Claude Code runs these commands. Replace `example.co.uk` with your own domain. Use the key-file command before the first check and again before attaching the domain if the app takes payments.

```sh
node scripts/deploy-hosted.mjs key-file --target production --name stripe
node scripts/deploy-hosted.mjs check --target production
node scripts/deploy-hosted.mjs plan --target production
node scripts/deploy-hosted.mjs create --target production --yes
node scripts/deploy-hosted.mjs database --target production --yes
node scripts/deploy-hosted.mjs deploy --target production --yes
node scripts/deploy-hosted.mjs key-file --target production --name stripe
node scripts/deploy-hosted.mjs domain --target production --domain example.co.uk --yes
```

If a live update breaks, Claude Code can put back the previous app version. If data changed, keep the backup and read [How to go back](RECOVERY.md) before anyone restores it.

```sh
node scripts/deploy-hosted.mjs back --target production --yes
```

When you finish, you can ask Claude Code to remove the saved access token and any live Stripe key file left on this computer.

```sh
node scripts/deploy-hosted.mjs forget --target production
```

## A second working copy on one computer

Founders take their copy on GitHub with **Use this template** (see the [README](../README.md)). `pnpm provision` is for a developer who wants another copy on the same computer, with its own local database and ports so the two do not collide:

```sh
pnpm provision /absolute/path/to/new-folder
```

It copies the commit you have checked out (or a tag, if you name one as a second argument), with no history, settings or data, starts a fresh Git history, records where it came from in `base-version.json`, installs the locked packages and runs the doctor. It refuses a folder that already exists. See [maintenance](MAINTAINER.md) and the [cost model](../COST-MODEL.md).

## What is deliberately absent

No recipe, community, billing, customer or sales features. Every business receives this same foundation, then adds what its own plan calls for during Ship.
