# Put the product live

## Choose the release

Use the exact app and approved revision from the handover. Record the GitHub change, the approved revision, the test address and the repeat results for each agreed fix. If a required repeat failed or is missing, keep the launch open. Keep the test address on its existing route.

Build the landing page and any essential launch changes in the same app change as the agreed fixes. Use the confirmed offer and price. Keep joining closed on the page and on direct sign-up and checkout routes. Check the privacy page and terms against what the app does. Mark any uncleared copy as a draft for the founder. Keep the current landing page available until the new address is checked.

## Set up the real address

1. Ask the founder to choose a free live address or a domain they already own. A new domain can wait. Use the app's existing provider and the founder's own accounts. A template's test address alone does not establish a separate production setup.
2. On the CoEngineers base Cloudflare setup, check `wrangler.jsonc` and the app's deployment instructions. The template uses the `online` environment for the test Worker. Preserve it. If the app has no live setup, prepare a separately named production Worker and `production` environment in the reviewed app change. In Workers & Pages, the founder connects that Worker to their GitHub copy, chooses a release branch pinned to the approved revision and configures its build and deploy commands. Use the copy's lockfile and build. For the unchanged base build, the production deploy can use `pnpm build && pnpm exec wrangler deploy --env production --keep-vars` once that environment names the production Worker. Confirm the exact settings against the app. Let the founder create or advance the release branch only when they intend to deploy. A GitHub merge for test must not publish production. If the host uses a manual release, guide the founder through the recorded release steps for that host. Confirm the active version in the dashboard.
3. Name the distinct production Worker, Supabase production database, production origin and exact sign-in return address separately from test. Carry the approved production settings by name, including the app origin, Supabase URL, publishable key and any server-only or Stripe settings that apply. Keep test accounts and test data on test, apart from the one empty practice account on the live app for the person’s repeat. Apply only the reviewed migration files to the intended database. Keep secrets in the hosting provider's own settings. Do not ask the founder to paste them. Have them check secure loading, sign-in and email delivery at the live address. If an owned domain is still connecting, use the working live address and record which is live. For a founder-owned domain, guide the founder to add it to the production Worker, follow the host’s DNS record instructions at their domain provider and check HTTPS before showing it. Preserve unrelated records and existing verified test settings.
4. The founder gives the release a name and date, and publishes this approved version. Keep joining closed throughout Week 19. Record what the founder confirms about release, and how they checked joining stayed closed.

## Payments and access

Keep the test address on Stripe test mode. Retest the agreed price and member access in test mode, including failed or ended payments where relevant. Keep payment and joining closed in the live release. Carry the confirmed results forward to the Week 20 checks.

## Walk the release on a phone

Ask the founder to open their confirmed live address in a private window after release. Check that the app and landing page load securely and nobody can sign up. Keep public joining closed during the later person check. Before release, have the Code brief make one practice account on the live app for that check, with no member data, since nobody can sign up there. Record only what the founder reports doing and seeing.

Check the privacy and terms links, how the founder sees errors and what backups and restore they can verify. Record actual cost and use where known. Keep any missing check visible. A preview, the test address or a green check without the matching live run cannot pass the signed-out production criterion.

## How to go back

Record who acts and which known good version to restore. Ask the founder to approve reverting the app pull request to undo the code change. In Cloudflare the founder can use Workers & Pages, the production Worker and Deployments to choose the known good version. Check for data changes and compatibility before rolling back. On a first release, agree how to close joining or put a short back soon page up. After restoring, check the public HTTPS address, closed joining while signed out, earlier journeys, payment mode and member separation. Say which data stays and how schema compatibility was checked. Rehearse without disturbing members and record what was tried. Keep data recovery separate from a code rollback.

Record the launch and pilot dates, live address, approved revision and what is still open. If a required address, account or check is missing, give the founder the one next action and leave the launch open.

Use “Live address: not confirmed” when it is open. Only use a live address or describe a release as having happened after the founder confirms that exact fact.
