# Going live: the longer parts of Week 21

## 1. Privacy notice and terms

On their yes, before the checks, write a `/privacy` page and a `/terms` page in the founder's brand, from `offer-facts.md`, `product.md` and what the app keeps (accounts, files, payments through Stripe, sign-up emails), with the business name and a contact email, and link both from the sign-in page. Show both in full before the save. Say once: "A UK business that keeps members' details may need to pay the ICO's data protection fee. ico.org.uk/fee tells you in a few minutes." They go live with the app.

## 2. Sign-up emails for real members

No `scripts/background.mjs` in the app folder: this is an older copy of the app and it cannot set this up. Do not ask. Say in one line that real members need an email sender before any invitation, and write "Sign-up emails: still to do" in `production.md`.

Otherwise, once the live app answers at the domain: "Sign-up emails reach only you for now. Real members need them from your own address. Resend sends them: free for up to 100 a day, then from $20 a month. Shall we set it up? It takes about ten minutes." No domain yet, or a no: write "Sign-up emails: still to do" in `production.md`. On yes, one at a time:

- "Make a free account at resend.com. Open **Domains**, press **Add domain**, type <domain> and choose the Ireland region. Press **Sign in to Cloudflare** and allow it, so it adds Resend's records to your domain (no button: add each record Resend shows in Cloudflare, under **DNS**). Tell me when Resend shows **Verified**. It can take a few minutes."
- "Open **API Keys**, press **Create API key**, name it after your app, choose **Sending access** and your domain, press **Add** and copy the key." Then `node scripts/deploy-hosted.mjs key-file --target production --name resend`: "I've opened a file. Paste the key after the equals sign, save and close the file, then tell me." Never read it out. A key pasted in the chat: "Please delete that from this chat. I'll open the file for it." and never use it.
- `email --from hello@<domain> --sender "<app name>" --to <the founder's own email>`, with its own yes: "I'm about to send your app's sign-up emails from hello@<domain>, through Resend, and send you one test email. Shall I?" Then ask whether it arrived, and: "Ask someone you know to join, or join again with another address of yours. The email should arrive within a minute."
- Write the sender in `production.md` under Checks on the live app.

## 3. The free plan

Say once: "Your live app is on Supabase's free plan. If nobody opens it for a week, Supabase pauses it. Before you invite members, choose a paid Supabase plan (from $25 a month), or open your app each week and press **Restore** in Supabase if it has paused." Write it in `production.md` under Checks on the live app.

## 4. The two vault files

```
# Production
## The live address
## How a change goes live   (plain words: on staging first, then your yes for each live change)
## How to go back           (the version that worked, and how Claude puts it back)
## Checks on the live app   (the join, the date)
```

```
# What I learnt: epic 8, go live
## What we built
## How it works        (plain words, no code)
## What I learnt
## What broke and how we fixed it
## Screens             (the page link)
## Next: Week 22
```
