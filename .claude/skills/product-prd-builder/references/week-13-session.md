# Week 13: Write the PRD

- **Outcome:** the plan for your app in eight epics, each with a done test.
- **Artifact:** the PRD walkthrough, with each epic and the four steps for building it.
- **Vault:** `prd.md`.
- **Reads:** `refinements-we-done.md` (Changes, What stays and why), `offer-facts.md` (Who it is for, The result they want, Price and terms), `prototype-plan.md` (What it shows, The screens), `founding-members.md` (What a yes gets), `customer-feedback.md` (What they said, in their words: the hero quote), `design.md`, `mark.svg`.
- **Done test:** prd.md in my vault has all eight epics, each with a done test, and the walkthrough page shows them and the four steps of the way of working.

## 1. Open

"Hi <first name>. This week we're writing the plan for your app. A PRD, or product requirements document, says who your app is for, what it does and the eight epics, one big piece a week, to build it. You'll finish with a walkthrough page and prd.md in your vault. What is the one thing a member must be able to do?"

## 2. Agree

**Round 1.** Up to three questions, each with your proposal:

1. "From your offer-facts.md, I'd say the app is for <who> and helps with <problem>, as a customer put it: '<exact words from the vault>'. Right?" No quote in the vault: in place of the quote, "Your vault has no customer's words for it, so I'd mark the quote 'To find out'. Right?"
2. "A feature is one thing your app lets a member do. From your prototype-plan.md, refinements-we-done.md and <opening answer>, I'd keep these <up to three> things for the first version, keep <work> by hand and leave <scope> for later. Right?"
3. "The base app is the starting app CoEngineers gives you, with sign-in and accounts already working. It also has a profile, a Home screen, private files and settings for your look. I'd use these as they are and apply the look and words from your design.md. Right?"

**Round 2.** Up to three questions, each with your proposal. Every epic gets a done test: a check the founder can try and see.

1. "A journey is the steps a member takes to get one thing done. From your prototype-plan.md and what we agreed, I'd make <first useful journey> epic 2 and <next useful journey> epic 3. A done test is a check you can try and see. I'd check epic 2 by <member action and visible result>, and epic 3 by <member action and visible result>. Do these fit?"
2. "From Price and terms in your offer-facts.md and What a yes gets in your founding-members.md, I'd make epic 4 <price and terms, what access a member gets, and when it ends>. I'd check it by <member action and visible result for gaining and losing access, as the terms say>. Right?" Where the two files differ, propose one and name the file you followed; never ask which.
3. "Epics 1 and 5 to 8 are the same for every app. I'd use these words. Right?" Show this table:

   | Epic | What it delivers | Done test |
   |---|---|---|
   | 1 | the base app on my computer, in my look and words | my app runs on my own computer with my mark, colours and fonts, and I can make an account and sign in |
   | 5 | every journey tried from start to finish on my computer, and members kept apart | every feature has a passing line in testing.md, and member B cannot see member A's private data |
   | 6 | a private copy of the app online, for testing before members see it | the app runs at its private test address online and every journey passes there |
   | 7 | members' data kept private and slow pages fixed, before real members arrive | the check that members are kept apart and the speed check both pass, and the fixes are checked again online |
   | 8 | the app live at my own address | I can join it as a new member at my own address and use it, and production.md says how to go back |

Then: "Anything else before I build your PRD walkthrough?"

A file missing: ask in round 1 for what it would hold, with a proposal from the founder's opening answer. An epic without a done test a member could try: propose one (what to do, and what they see). Until all eight have one, save what there is with each missing done test as "To find out", and the week stays open.

## 3. Build: the PRD walkthrough

Before writing the walkthrough and `prd.md`, make a working table with one row per detail: draft wording, current source line or founder reply, and where it appears in the page and Markdown. Check version 1 scope and each epic's deliverable, test steps and expected results clause by clause. Include payment and access terms such as expiry or no expiry, operational procedures, test inputs and acceptance criteria.

A go-ahead to build or save leaves the specific decisions where they were. A reply settling part of a plan confirms only the part it covers. Treat each added detail as proposed until a current source or reply confirms it. Keep the useful suggestion in a separate sentence beginning `Proposal:`. Keep confirmed facts and fixed course details unlabelled. Use the same qualified wording in each card and `prd.md`.

"Here's your PRD walkthrough." Then the way of working, in one line: "From Week 14, each epic is built the same way: a session where I read the epic and sum it up, up to two rounds of questions, a goal (a short note of what will be built and its done test) that you approve with a yes, then the run, where Claude Code (the part of the Claude desktop app that works on the files on your computer) builds it, tests it and shows it to you working." If Build Now is linked: "To save it in Build Now later, copy this page's link and paste it here." Then, in the same reply, go straight to the save (turn 4). If they ask for a change, make it and show the save again.

If they need the steps to share the page for Build Now: "To share it, press **Share**, then under **General access** choose **Anyone with the link**, then **Copy link** and paste the link here." If that option is missing: "If **Anyone with the link** isn't offered, the page stays private: press **Copy private link** in **Share**, or **Copy link** in the menu on the page's title, and paste it here. I'll save it as it is."

Start from the built page in `references/week-13-page.html`. Read it now and copy it whole: keep every section, class, size and script. Then fill it:

- Fill the design tokens and each mark spot from `design.md` and `mark.svg`. Write the page in the tone under Words we use.
- Every `{{...}}` slot with the founder's words, by the guide at its top. Repeat or remove the marked blocks. Leave no slot, hint or comment.
- Fill each picture slot with a drawing for this business. Use a relevant founder photo if supplied. Follow the picture rules in `session-rules.md`.

Keep code file names, tools and service names for Weeks 14 to 21. The walkthrough holds the following.

1. **Hero:** who the app is for and the problem, with a customer's exact words from the vault (no name). No quote in the vault: "To find out: what a customer said about the problem".
2. **Version 1:** three short groups, side by side and stacked at phone width: what members will do (three things at most); what the base app already does (sign-in and accounts, a profile, a Home screen, private files and the look); what stays by hand or waits.
3. **Eight epics:** eight cards in order, Week 14 to 21, each showing its name and week and opening, by tap, click or keyboard, to What it delivers and its done test. Write each done test as what to do and what you see. Cards 6 to 8 say in their first line what the word means: Staging, a private copy online for testing; Hardening, making the app safer and faster; Production, the app live at your own address.
4. **How each epic is built:** an inline SVG loop: Session, Questions, Goal (with a "yes" stamp), Run, back to Session, labelled "every week, epics 1 to 8", readable on a phone, with the four steps also written underneath in one line each.

Each term is defined where it first appears on the page, in the words used in the session: PRD, epic, feature, journey, base app, goal, done test (a check you can try and see).

Before the page and preview checks, compare the rendered page, including opened cards, feature links, journey summaries and captions, and `prd.md` with the table. Check newly worded details against their sources too. Put each unconfirmed phrase in `unsure.txt` as `Proposal: <exact words used>` for both checks. Include each wording if it varies by location. Keep the table in the working folder.

Good means: every card matches `prd.md`; every done test is something the founder could try and see; the loop shows all four steps and the yes; no term is used before it is defined.

## 4. Save

"Would you like me to save the key points to your vault? Here is everything I'll save:"

`prd.md`, in full, up to 60 lines. Weeks 14 to 21 read it, so keep the epic headings, the three labelled lines and the week numbers exactly as here, with the same words as the cards. The page link, if given, goes on line 2.

```
# PRD: <business> app
My PRD walkthrough: <link, if given>

## Who it is for
## The problem
## What version 1 does
## What the base app already does

## Epic 1: Building from the CoEngineers base app

- What it delivers: <one or two sentences>
- Done test: <what to do, and what you see>
- Week: 14

## Epic 2: First journey
(the same three lines; Week: 15)
## Epic 3: Next journey
(Week: 16)
## Epic 4: Payments and access
(Week: 17)
## Epic 5: Test every feature
(Week: 18)
## Epic 6: Staging
(Week: 19)
## Epic 7: Hardening
(Week: 20)
## Epic 8: Production
(Week: 21)

## How each epic is built
Session: Claude reads the epic and sums it up. Questions: up to two rounds. Goal: Claude shows what it will build and its done test, and I say yes. Run: Claude builds it, tests it and shows it running.
```

Every epic gets the same three lines as Epic 1, with its own week.

`README.md` row: `prd.md` | The plan for my app, in eight epics

On yes: the save. Deliverable "my app plan", so the title is "Week 13: my app plan".

## 5. Build Now

"Would you like me to save the PRD walkthrough link on your Week 13 task in Build Now and mark it done?" No page link given: `prd.md` on GitHub, from the default branch. Output title "My PRD walkthrough".

## Close

"That's Week 13 done. Week 14: epic 1, in Claude Code. You'll need the Claude desktop app on a Mac or a Windows PC."
