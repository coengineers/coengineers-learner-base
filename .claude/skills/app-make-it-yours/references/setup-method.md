# Week 14 setup and branding

## Account and repo checks

Start from the working GitHub, Supabase and Cloudflare accounts checked in Week 13. If an account is missing, return to that check before changing the app. Keep passwords and recovery codes with the founder. Reuse a verified private app copy and resume any unfinished step.

Give the hand-over as separate actions, in order:

1. Open the [base app template](https://github.com/coengineers/coengineers-learner-base).
2. Press **Use this template**.
3. Press **Create a new repository**.
4. Enter the new app name in your own account or organisation.
5. Select **Private**.
6. Press **Create repository**.
7. Copy the brief.
8. Open [Claude Code on the web](https://claude.ai/code).
9. Under **Repo**, choose your private app copy.
10. Paste the brief.
11. Send it.
12. Follow the test address setup steps.
13. Bring the five-line report back to this chat.

Verify the exact app selection before handing over. If the template copy or hosting is blocked, give the next step and agree a dated return. Give database and hosting steps only for the app’s test setup.

## What to put in the Code paste

- Fetch the private app's default branch, check open changes, and read its README, `docs/MAINTAINER.md` and `docs/BRANDING.md`. Use the current app's settings and scripts. If it is a fresh copy, use a unique test Worker name under `env.online` in `wrangler.jsonc`. Ask the founder to read the test Worker name and their workers.dev subdomain from their dashboard. If unavailable, mark the address pending and give the route to find it. Never guess the subdomain. Use that expected HTTPS origin in the record and mark its checks pending until it loads. Apply the agreed brand centrally through `apps/web/src/brand.ts` in the current template. Replace the member-facing template words in Home, sign-in, sign-up, recovery, cards, banners, footers, workspace, Guide and title. Keep neutral controls and app behaviour. Read the branding guide for the wordmark asset path and logo settings. Check name, logo and contrast on phone and desktop.
- Include the setup page in the same branch and the tests affected by the changed branding. Mark the deployment and phone checks as pending in the change until they happen. Include the candidate HTTPS origin, how the founder will connect that build, the members' first journey placement and the existing and later features. Check the app source with its own scripts, such as `pnpm verify:source`. Confirm the app's browser verification before approval when the required check runs in GitHub. Copy the database, email confirmation, allowed return address and hosting steps below into the filled `app-handover.md` paste. Read back the one app change as the save rules say.

## Join up the approved test build

1. In Supabase, the founder opens or creates their project in the agreed region. Use `supabase/migrations/` from the approved app in date order. For a new project the founder can run them in its SQL editor. For an existing project inspect the applied versions first and apply just the pending migrations. Track what ran so a retry resumes safely. Confirm email sending, leave confirmation on and set the app's HTTPS origin as the site URL. Allow the origin and its `/account` return address where the current app needs them. Use the current project's approved account and recovery settings. Do not run `supabase config push` against the hosted project. The default Supabase mail sender sends only to authorised team addresses. For another tester, use a separate practice account signed in by the founder, or a founder-configured approved test mail route. Never grant a tester dashboard access just for email.
2. In Cloudflare, the founder connects only this private GitHub repo to their test Worker through Workers Builds. On the first run use the approved default branch and the Worker name from its Wrangler config. Set the repository root, locked pnpm dependencies and Node version the project specifies. Use the app's existing deploy script, `pnpm run online` in the current template, unless the existing test deployment has its own verified route. Keep unapproved branches off the stable test Worker. In the Worker settings the founder enters `APP_ORIGIN`, `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` from their own dashboards. Use the provider UI, never chat or tracked code. The template does not need a service-role key for this.
3. Confirm the Cloudflare deployment log points to the approved commit and that the HTTPS address, `/api/health` and `/api/ready` work. Mark automatic updates verified only when a connected approved GitHub change reaches the test address without a manual deployment. If Git import is unavailable, guide the account owner to deploy the approved checkout with the app's documented command and their own Cloudflare authorisation. If the founder has only the browser and cannot run that route, keep this check open and say “Ask whoever set up your online home to update it.” Make no second repository change to bypass a hosting problem.
4. After Finish, the founder opens the setup page, then its test address on their phone. Sign up with an allowed practice address, confirm the email, sign in, check the Home words and mark, open the account and try a private practice file, then remove it. Sign out and sign back in. Test recovery if settings changed. Say what was actually seen. Label any unchecked sign-in, delivery or update honestly. A local screenshot is evidence of the branch build. It leaves the hosted check open.

## Setup page

Use a short Markdown page in the private app repo. Include the founder's app and test address, the database and region, who owns each service, the latest checked cost, sign-in, Home, account, private files and the Claude connection only if present, planned feature location and the automatic or manual update steps. Link it from the existing Week 13 plan when its planned link was saved. For a new app address that differs from the expected value, give the verified link in the hand-back and Build Now result. Use the existing record on a rerun. Keep any founder's account details, tester words, secret values and unverified claims out of the app record.
