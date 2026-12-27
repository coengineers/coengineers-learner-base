# Maintain the foundation

`main` is the release: founders copy it with Use this template, so only merge what has passed the check.

## Versions and upgrades

Use semantic versions in `base-version.json`. Security fixes require an explicit learner notification and reviewed patch; framework upgrades are separate changes. Compare a learner's recorded source version with a newer base in a branch. Never overwrite their product files. Resolve conflicts with their business requirements, run verification and let the learner approve.

## Migration and rollback

The Drizzle schema records typed application tables; ordered SQL migrations additionally own provider-specific auth references, constraints, grants, RLS and storage policies. This deliberate split must be reviewed together. Do not apply Drizzle push to hosted data. Use additive migrations first, deploy compatible code, then remove old columns in a later release.

Code rollback restores a known Worker version. Schema rollback must not drop new user data; prefer a corrective forward migration. Before a destructive change, export and test recovery in an isolated environment. Database exports alone do not back up file contents or external OAuth credentials. The [local recovery drill](RECOVERY.md) now proves identity, profile and file restoration with ownership checks in an isolated fixture. Full hosted recovery and scheduled/off-site backups remain release blockers.

## Local isolation

The canonical preview uses Supabase project ID `coengineers-learner-base`, database port 58322, API port 58321, mail port 58324, Worker port 8787 and Vite port 4310. Provisioning assigns the copy a distinct Docker project and deterministic local ports, updating configuration, scripts, tests and documentation together. If those ports are already occupied, stop and choose a new destination rather than borrowing another application's services.

## Putting a copy online

The founder owns the GitHub, Cloudflare and Supabase accounts. Follow [Staging and Going live](DEVELOPING.md#staging) with `scripts/deploy-hosted.mjs`. Dry runs show what the command would do. Changes to the copies online need `--yes`.

- The script sets the Worker names from the app's repository name. Staging uses `APP_ENV=uat`. Live uses `APP_ENV=production`. Each has its own Supabase project and password.
- The script reads `.local/supabase-token` for the Supabase CLI and Management API. It sets hosted sign-in through the Management API. The checked-in Supabase config is for the local stack. [Supabase Auth settings](https://supabase.com/docs/reference/api/v1-update-auth-service-config)
- The script sends Worker settings through standard input. The base app needs the public Supabase key. An app that reads a server-only Supabase key gets it as a Worker secret. [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
- Keep `hosted.json` in Git. It records addresses, project references and Worker versions. Keep `.local/`, `.dev.vars` and `.prod.vars` private.
- A live database change starts with a private export in `.local/backups/`. For a code rollback, use `back` and check the matching app journey afterwards. See [How to go back](RECOVERY.md). [Cloudflare rollback](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)

These commands need an account-backed rehearsal before the first live run. Check sign-up, confirmation mail, password recovery, a second deploy and a rollback on the rehearsal copy.

## Hosted email sign-in

The app offers email/password sign-in, account creation and password recovery in local and hosted modes. Keep hosted email confirmation enabled. Configure the Supabase site URL and allowed redirects for the HTTPS app origin and `/account`. Configure custom SMTP before inviting people outside the project's team; the default Supabase mail service reaches only the team, two messages an hour. The `email` step in `scripts/deploy-hosted.mjs` does this with the founder's own Resend account: the founder verifies their domain in Resend and pastes a sending key into `.local/resend-key` (or a maintainer sets `RESEND_API_KEY`). The step sends one test email through Resend's API, then sets the project's SMTP to `smtp.resend.com` port 465 with user `resend`, raises `rate_limit_email_sent` to 30 an hour (through the Management API it stays at 2 until set), removes the key file and records the sender, never the key, in `hosted.json`. Resend's free plan sends 3,000 emails a month, 100 a day. Verify signup confirmation, recovery, password update and sign-in on the actual hosted origin using a controlled test address. Local inbox tests and a locally simulated hosted screen do not prove delivery or provider settings. See [Supabase SMTP](https://supabase.com/docs/guides/auth/auth-smtp), checked 25 September 2026.

## Carry Ship skills with learner copies

Claude Code on the web runs the skills kept in the app at `.claude/skills/`, not the plugin installed in Claude. So the app carries its own copy of the 20 Ship skills (the build skills, the accounts session and the Week 13 to 21 labs), and that copy has to be kept up to date with the plugin.

There is one way skills reach this base app: `scripts/vendor-ship-skills.py`. Its `SKILLS` list is the list. Nobody copies skill files in by hand.

```sh
python3 scripts/vendor-ship-skills.py /path/to/coengineers-plugin --replace
```

The plugin checkout must be committed and clean. The command copies the listed skills and every file they use, applies `TEMPLATE_EDITS`, records the plugin version, commit and each file's SHA-256 in `.claude/ship-skills-manifest.json`, and reads every installed file back. Running it again on the same plugin commit changes nothing. Without `--replace` it refuses to touch skills that are already there. With `--replace` it replaces them only if nobody has edited them since they were last brought in; otherwise it names the edited files and changes nothing. Open the result as a change and merge it when the check is green.

`TEMPLATE_EDITS`, in the same script, is where this template changes the plugin's words, so they are true for every course that uses the template: the help line, and the name of the page a founder works from. Each edit names its files, the exact old text and the new text. The vendor run applies them after every copy and records each one in the manifest's `templateEdits`, so a re-vendor keeps them. An old text that is missing, or found more than once, stops the run: the plugin changed, so check that edit. Change the edit list, never the skill files.

CI runs `python3 scripts/vendor-ship-skills.py --check` on every change. It compares every file under `.claude/skills` with the SHA-256 recorded in `.claude/ship-skills-manifest.json` and fails if a file was edited, added or removed by hand.

Run it after every plugin release that touches a build skill or a Ship lab.

### Bringing a learner's existing copy up to date

The founder pastes the line under "Keeping your app up to date" in the [README](../README.md). It brings in code, packages and skills together. Claude Code follows the README on `main`, because an older copy has neither the steps nor the script.

`scripts/update-app.mjs` does the work, on a new branch:

- It finds the version the copy came from: `sourceCommit` in `base-version.json`, or the commit on `main` with the same files as the copy's first commit. So never rewrite the history of `main`.
- It merges what changed here since then. A founder's own files are not touched. Where both sides changed the same lines, `brand.ts` and Markdown files stay as the founder's.
- It stops, with nothing changed, for unsaved work, an unfinished week, the same lines of code changed on both sides (`pnpm-lock.yaml` too, if the founder added a package), a database changed on both sides, or a copy it does not recognise.
- It never changes `.github/`, because GitHub can refuse that push.
- It records the new `sourceCommit`, so the next update starts from there.

The start script keeps a local project ID in `supabase/config.toml`. A release that changes that file makes the update stop on any computer that has run the app.

### When the update stops at a clash

It is then a reviewed change that Claude Code makes in the learner's own copy, and it needs a person who understands the diff. The founder pastes this into Claude Code with their app chosen:

> Bring my app up to date with the CoEngineers base app version <new version>, as a change for me to approve. Do not overwrite my product files.

Claude Code then:

1. Fetches the template with `git fetch https://github.com/coengineers/coengineers-learner-base.git main` and reads the release's PR (the maintainer lists the changed files and any new settings in the notice).
2. Compares only those listed files, including `package.json` and `pnpm-lock.yaml` for dependency patches, with `git diff HEAD FETCH_HEAD -- <files>`.
3. Applies each listed file on a branch. Where the learner has edited the same file (usually `apps/web/src/brand.ts` or a page they built), it merges by hand and keeps the learner's product behaviour and their brand values; it never takes the template's version of those over theirs.
4. Runs `pnpm install` and `pnpm verify`, and reports anything red.
5. Opens the change. The learner approves it after the checks are green; only then does it go online.
