#!/usr/bin/env python3
"""The CoEngineers lab check. Every lab runs it before it may say a page is ready,
show a save, say saved, or close the week. It prints what to fix, or the exact words to use.

  python3 lab_check.py page    WEEK PAGE.html --people FILE --unsure FILE [--founder NAME] [--business NAME] [--fonts "A,B"] [--colours "#hex,#hex"]
  python3 lab_check.py preview WEEK SAVE_DIR --main MAIN_DIR --people FILE --unsure FILE [--founder NAME] [--business NAME]
  python3 lab_check.py before-push WEEK SAVE_DIR --current CURRENT_DIR
  python3 lab_check.py saved   WEEK SAVE_DIR (--back BACK_DIR | --repo OWNER/NAME)
  python3 lab_check.py app     [APP_DIR] --record FILE [--page WEEK CHECKED_COPY | --after]
  python3 lab_check.py close   WEEK (--done | --open) [--save SAVE_DIR]

SAVE_DIR holds every file you will save, at its path in the vault, README.md included.
MAIN_DIR holds the current copy, from the vault's default branch, of README.md and every file you change.
BACK_DIR, an empty folder of its own, holds each saved file exactly as the default branch returns it after the merge.
People FILE: every person's name seen in the vault or the chat, one per line (it may be empty).
Unsure FILE: every point the founder was unsure of, planned but has not done, or did not
confirm, in their own words, one per line (it may be empty). Prefix suggestions awaiting
confirmation with "Proposal:" and use their exact display wording.
The preview records what was shown beside SAVE_DIR (SAVE_DIR.shown.json); the saved check
compares the read-back with that record. Never push the record.
Exit 0: go on, using the words printed. Exit 1: fix what is listed and run it again.
Exit 2: the check could not run that step: say so in one line; the week stays open.
"""

WEEK_DATA = r'''{"0":{"brand":false,"close":"That's Week 0 done. Week 2: build your vault.","code":false,"files":{},"link":false,"private":false,"rows":{}},"10":{"brand":true,"close":"That's Week 10 done. Week 11: ask for money.","code":false,"files":{"initial-customer-feedback.md":{"headings":["# Initial customer feedback","## Who tried it","## The offer","## The deck","## The prototype","## Problems two or more people hit","## Changes to make"],"max":40,"new":true}},"link":false,"private":true,"rows":{"initial-customer-feedback.md":"What people did and said about my offer, deck and prototype"}},"11":{"brand":true,"close":"That's Week 11 done. Week 12: refine your offer.","code":false,"files":{"founding-members.md":{"headings":["# Founding members","## The ask","## Who I asked","## Answers","## What a yes gets","## Next steps","## What I learnt"],"max":40,"new":true}},"link":false,"private":true,"rows":{"founding-members.md":"Who I asked to pay, and their answers"}},"12":{"brand":true,"close":"That's Week 12 done. Week 13: write the plan for your app.","code":false,"files":{"deck.md":{"headings":["## Link"],"max":40,"new":false},"offer-facts.md":{"headings":[],"max":40,"new":false},"offer.md":{"headings":["## Link"],"max":40,"new":false},"prototype-plan.md":{"headings":["## Link"],"max":40,"new":false},"refinements-we-done.md":{"headings":["# Refinements we made","## What we heard","## Changes","## What stays and why"],"max":40,"new":true}},"link":true,"private":false,"rows":{"refinements-we-done.md":"What I changed after testing, and why"}},"13":{"brand":true,"close":"That's Week 13 done. Week 14: epic 1, in Claude Code. You'll need the Claude desktop app on a Mac or a Windows PC.","code":false,"files":{"prd.md":{"headings":["# PRD: <business> app","## Who it is for","## The problem","## What version 1 does","## What the base app already does","## Epic 1: Building from the CoEngineers base app","## Epic 2: First journey","## Epic 3: Next journey","## Epic 4: Payments and access","## Epic 5: Test every feature","## Epic 6: Staging","## Epic 7: Hardening","## Epic 8: Production","## How each epic is built"],"max":60,"new":true,"repeat":true}},"link":false,"private":false,"rows":{"prd.md":"The plan for my app, in eight epics"}},"14":{"brand":true,"close":"That's Week 14 done. Week 15: epic 2, your first journey.","code":true,"files":{"what-i-learnt-epic-1.md":{"headings":["# What I learnt: epic 1, the base app in my brand","## What we built","## How it works","## What I learnt","## What broke and how we fixed it","## Screens","## Next: epic 2"],"max":40,"new":true}},"link":false,"private":false,"rows":{"what-i-learnt-epic-1.md":"What I built and learnt in epic 1"}},"15":{"brand":true,"close":"That's Week 15 done. Week 16: epic 3, your next journey.","code":true,"files":{"what-i-learnt-epic-2.md":{"headings":["# What I learnt: epic 2, <journey name>","## What we built","## How it works","## What I learnt","## What broke and how we fixed it","## Screens","## Next: epic 3"],"max":40,"new":true}},"link":false,"private":false,"rows":{"what-i-learnt-epic-2.md":"What I learnt building epic 2"}},"16":{"brand":true,"close":"That's Week 16 done. Week 17: epic 4, payments and access.","code":true,"files":{"what-i-learnt-epic-3.md":{"headings":["# What I learnt: epic 3, <journey name>","## What we built","## How it works","## What I learnt","## What broke and how we fixed it","## Screens","## Next: epic 4"],"max":40,"new":true}},"link":false,"private":false,"rows":{"what-i-learnt-epic-3.md":"What I built and learnt in epic 3"}},"17":{"brand":true,"close":"That's Week 17 done. Week 18: epic 5, test every feature.","code":true,"files":{"what-i-learnt-epic-4.md":{"headings":["# What I learnt: epic 4, payments and access","## What we built","## How it works","## What I learnt","## What broke and how we fixed it","## Screens","## Next: epic 5"],"max":40,"new":true}},"link":false,"private":false,"rows":{"what-i-learnt-epic-4.md":"What I built and learnt in epic 4"}},"18":{"brand":true,"close":"That's Week 18 done. Week 19: epic 6, move your app to staging.","code":true,"files":{"testing.md":{"headings":["# Feature tests","## Feature checklist","## How we test","## Results","## Fixed","## Still open"],"max":40,"new":true},"what-i-learnt-epic-5.md":{"headings":["# What I learnt: epic 5, test every feature","## What we built","## How it works","## What I learnt","## What broke and how we fixed it","## Screens","## Next: epic 6"],"max":40,"new":true}},"link":false,"private":false,"rows":{"testing.md":"Every feature's test result","what-i-learnt-epic-5.md":"What I built and learnt in epic 5"}},"19":{"brand":true,"close":"That's Week 19 done. Week 20: epic 7, harden your app. Start turning on live payments in Stripe now: it asks for your business details, your bank account and proof of who you are, and approval can take a few days before Week 21.","code":true,"files":{"staging.md":{"headings":["# Staging","## The staging address","## What runs where","## How a change gets to staging","## Checks passed"],"max":40,"new":true},"what-i-learnt-epic-6.md":{"headings":["# What I learnt: epic 6, staging","## What we built","## How it works","## What I learnt","## What broke and how we fixed it","## Screens","## Next: epic 7"],"max":40,"new":true}},"link":false,"private":false,"rows":{"staging.md":"My staging address and how a change gets there","what-i-learnt-epic-6.md":"What I built and learnt in epic 6"}},"2":{"brand":false,"close":"That's Week 2 done. Week 3: keep your vault current.","code":false,"files":{"marketing.md":{"headings":["# Marketing","## Where my customers are","## What I say","## Channels I use now"],"max":40,"new":true},"product.md":{"headings":["# Product","## What we sell","## Who it is for","## The problem we solve","## How it works"],"max":40,"new":true},"sales.md":{"headings":["# Sales","## Who buys","## How they buy","## Price so far","## What they ask before buying"],"max":40,"new":true}},"link":false,"private":false,"rows":{"marketing.md":"Where my customers are and what I say","product.md":"What I sell, who for and the problem","sales.md":"Who buys, how and at what price"}},"20":{"brand":true,"close":"That's Week 20 done. Week 21: epic 8, put your app live.","code":true,"files":{"hardening.md":{"headings":["# Hardening","## Security checks","## Speed check","## What we fixed","## Still to watch"],"max":40,"new":true},"what-i-learnt-epic-7.md":{"headings":["# What I learnt: epic 7, hardening","## What we built","## How it works","## What I learnt","## What broke and how we fixed it","## Screens","## Next: epic 8"],"max":40,"new":true}},"link":false,"private":false,"rows":{"hardening.md":"What I checked and fixed before going live","what-i-learnt-epic-7.md":"What I built and learnt in epic 7"}},"21":{"brand":true,"close":"That's Week 21 done. Week 22: build a warm list.","code":true,"files":{"production.md":{"headings":["# Production","## The live address","## How a change goes live","## How to go back","## Checks on the live app"],"max":40,"new":true},"what-i-learnt-epic-8.md":{"headings":["# What I learnt: epic 8, go live","## What we built","## How it works","## What I learnt","## What broke and how we fixed it","## Screens","## Next: Week 22"],"max":40,"new":true}},"link":false,"private":false,"rows":{"production.md":"My live address and how to go back","what-i-learnt-epic-8.md":"What I built and learnt in epic 8"}},"22":{"brand":true,"close":"That's Week 22 done. Week 23: talk to your warm list.","code":false,"files":{"warm-list.md":{"headings":["# Warm list","## Who fits","## Groups and counts","## Week 11 yeses","## Left off","## What I learnt"],"max":30,"new":true}},"link":false,"private":true,"rows":{"warm-list.md":"Who I know who might buy, by group"}},"23":{"brand":true,"close":"That's Week 23 done. Week 24: plan your social media.","code":false,"files":{"conversation-summary.md":{"headings":["# Conversation summary","## Who I spoke to","## What people said","## Week 11 yeses invited","## What happens next"],"max":40,"new":true}},"link":false,"private":true,"rows":{"conversation-summary.md":"Who I spoke to, what they said and what happens next"}},"24":{"brand":true,"close":"That's Week 24 done. Week 25: post for a week.","code":false,"files":{"social-media-strategy.md":{"headings":["# Social media strategy","## Who we talk to","## Where they are","## What we post","## How often","## The one ask","## How we measure"],"max":40,"new":true}},"link":false,"private":false,"rows":{"social-media-strategy.md":"Where I post, what, how often and my one ask"}},"25":{"brand":true,"close":"That's Week 25 done. Week 26: build your founder OS.","code":false,"files":{"posts.md":{"headings":["# Posts: week of <date>","## <Date>, <channel>","## What worked"],"max":40,"new":true,"repeat":true}},"link":false,"private":false,"rows":{"posts.md":"The week's posts, their links and what worked"}},"26":{"brand":true,"close":"That's the course done. Your first weekly review is in your Founder OS.","code":false,"files":{"founder-os.md":{"headings":["# Founder OS","## My 90-day goal","## My week","## My weekly review","## Where things live","## What I stop doing","## First review, dated: what I decided"],"max":40,"new":true}},"link":false,"private":false,"rows":{"founder-os.md":"How I run my business each week, and my first review"}},"3":{"brand":false,"close":"That's Week 3 done. Week 4: build your design system.","code":false,"files":{"competitors/<competitor-name>.md":{"headings":["# <Competitor name>","## What they sell","## Price","## Who buys it","## What their customers say","## How we differ"],"max":40,"new":true,"repeat":true},"money-plan.md":{"headings":["# Money plan","## How we make money","## Costs each month","## First target"],"max":40,"new":true},"sales.md":{"headings":["## What customers said"],"max":40,"new":false}},"link":false,"private":false,"rows":{"competitors/<competitor-name>.md":"<Name>: what customers could choose instead","money-plan.md":"How I make money, my costs and first target","sales.md":"Who buys, how, the price and what customers said"}},"4":{"brand":true,"close":"That's Week 4 done. Week 5: talk to customers.","code":false,"files":{"design.md":{"headings":["# Design system: <business>","## Who it is for and how it should feel","## Mark","## Colours","## Fonts","## Buttons and cards","## Words we use","## Do and don't"],"max":40,"new":true},"mark.svg":{"headings":[],"max":40,"new":true}},"link":false,"private":false,"rows":{"design.md":"My look: mark, colours, fonts","mark.svg":"The picture of my mark"}},"5":{"brand":true,"close":"That's Week 5 done. Week 6: build your offer.","code":false,"files":{"customer-feedback.md":{"headings":["# Customer feedback","## Who I spoke to","## What I asked","## What they said, in their words","## What it tells me","## Who is happy to hear more"],"max":40,"new":true}},"link":false,"private":true,"rows":{"customer-feedback.md":"What three people who fit told me, by role"}},"6":{"brand":true,"close":"That's Week 6 done. Week 7: put your offer on one page.","code":false,"files":{"offer-facts.md":{"headings":["# Offer facts: <offer name>","## Who it is for","## The result they want","## Problems and what removes them","## The value equation","## Price and terms","## In 30 seconds","## Still to hear from customers"],"max":40,"new":true}},"link":false,"private":false,"rows":{"offer-facts.md":"My offer: who, what, price, why it is strong"}},"7":{"brand":true,"close":"That's Week 7 done. Week 8: build your offer deck.","code":false,"files":{"offer.md":{"headings":["# Offer page: <offer name>","## Headline","## Who it is for","## What you get","## Price","## What to do next","## Link"],"max":40,"new":true}},"link":true,"private":false,"rows":{"offer.md":"My offer page's words and its public link"}},"8":{"brand":true,"close":"That's Week 8 done. Week 9: build your prototype.","code":false,"files":{"deck.md":{"headings":["# Offer deck: <offer name>","## Slide 1: <title>","## Link"],"max":40,"new":true,"repeat":true}},"link":true,"private":false,"rows":{"deck.md":"My offer deck: each slide, its notes and the link"}},"9":{"brand":true,"close":"That's Week 9 done. Week 10: test your offer, deck and prototype with people.","code":false,"files":{"prototype-plan.md":{"headings":["# Prototype plan","## What it shows","## The screens","## Three things to try","## What I want to learn","## Link"],"max":40,"new":true}},"link":true,"private":false,"rows":{"prototype-plan.md":"My prototype: its screens, three things to try and the link"}}}'''

import argparse
import difflib
import fnmatch
import hashlib
import html
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

WEEKS = {int(k): v for k, v in json.loads(WEEK_DATA).items()}
# README sections a week may change besides the rows of "## What is in this vault".
README_SECTIONS = {0: ("#",), 2: ("## One line",), **{w: ("## My app",) for w in range(14, 22)}}
VAULT_TABLE = "## What is in this vault"
PICTURES = (".png", ".jpg", ".jpeg", ".webp", ".gif")

BANNED = [
    (re.compile(r"second brain", re.I), '"second brain" (say "vault")'),
    (re.compile(r"\bproper(ly)?\b", re.I), '"proper"'),
    (re.compile(r"\bplainly\b", re.I), '"plainly"'),
    (re.compile(r"\brhythm\b", re.I), '"rhythm"'),
    (re.compile("—"), "an em dash"),
    (re.compile(r"\bmade[ -]up\b|\billustrative\b|\bfictional\b|made with AI", re.I), "a made-up or AI label"),
    (re.compile(r"\bCo-Engineers\b|\bCoengineers\b"), 'the brand spelt wrong (write "CoEngineers")'),
    (re.compile(r"\{\{[A-Z0-9_ ]+\}\}"), "a slot left unfilled"),
    (re.compile(r"\blorem ipsum\b", re.I), "placeholder text"),
    (re.compile(r"\bworktree\b|\bread-back\b|Copy for Claude|Claude address", re.I), "a word a founder never sees"),
    (re.compile(r"(?m)^\W*(Decided|Testing|Unknown)\s*(:|$)"), "a Decided, Testing or Unknown label"),
]
CREDIT = re.compile(r"\b(by|from|with|says|said)\s+([A-Z][a-z]+)\s+([A-Z][a-z]+)(?:'s)?\b")
BUSINESS_WORDS = {"Chilli", "Community", "Build", "Now", "Claude", "Code", "Google", "Fonts", "GitHub"}
EMAIL = re.compile(r"[\w.+-]+@[\w-]+(\.[\w-]+)+")
PHONE = re.compile(r"(?<![\d£.,])(?:\+44\s?\(?0?\)?\s?|0)(?:7\d{3}|1\d{3}|2\d)\s?\d{3}\s?\d{3,4}(?!\d)")
STATUS = re.compile(r"\b(posted|published|went live|now live)\b(?!\s+(words|copy|text|version|wording))", re.I)
STATUS_OPEN = re.compile(
    r"\b(not|never|no|yet to be|to be|will be|plan(ned)? to be|ready to be|draft(ed)?|before it is|once)\s+(yet\s+)?"
    r"(be\s+)?(posted|published|live)\b|\b(posted|published|live)\s+yet\b|\bnot yet\b.{0,20}\b(posted|published|live)\b|"
    r"\b(when|once|after|until|before|if)\b.{0,25}\b(posted|published|live)\b", re.I)
URL = re.compile(r"https?://\S+")
HEDGES = re.compile(
    r"to find out|not sure|unsure|not yet|maybe|might|\bif\b|\baim|\bhope|\bplan|\bproposal\s*:|to confirm|not confirmed|unconfirmed|"
    r"\bto test\b|\btrial\b|not given|\bdraft|\bwould\b|\bcould\b|\bguess|\bprobably|\bthink|\bopen\b|\?|not passed|"
    r"\bwhen\b.*\bready|\bperhaps|\bhoping|\btry\b", re.I)
STOP = set("""about above after again also always another back been before being below between both cannot could
does doing done down each even every from have having here into just like make many more most much must need never
next only other over same should some such than that their them then there these they this those through under until
very want were what when where which while will with within without would your yours week weeks people person thing
things really maybe might sure think going still yet""".split())
NEVER_SAVE = re.compile(r"(^|/)(\.local|node_modules|\.wrangler)(/|$)|(^|/)\.dev\.vars|(^|/)\.prod\.vars|(^|/)\.env(\.|$)|"
                        r"\.vars$|\.pem$|\.key$|reviewer\.json$", re.I)
PROPOSAL = re.compile(r"^[\s#>*+\-\d.)_`]*proposal\s*:[\s*_`]*", re.I)
CLAUSE_BREAK = re.compile(r"\s*[;|]\s*|(?<=[.!?])\s+")


class Stop(Exception):
    pass


class Report:
    def __init__(self):
        self.problems = []

    def add(self, where, text):
        line = f"FIX {where}: {text}"
        if line not in self.problems:
            self.problems.append(line)

    def finish(self, ok_lines):
        if self.problems:
            print("NOT READY. Fix each line below, then run this check again. Tell the founder nothing about it.")
            print("\n".join(self.problems))
            sys.exit(1)
        print("\n".join(ok_lines))
        sys.exit(0)


def week_of(value):
    week = int(value)
    if week not in WEEKS:
        raise Stop(f"there is no Week {week} in the course")
    return week, WEEKS[week]


def text_of(path):
    return path.read_bytes().decode("utf-8", errors="replace").replace("\r\n", "\n")


def read_lines(path, what):
    if not path:
        raise Stop(f"the {what} file is missing: make it (it may be empty) and pass it")
    file = Path(path)
    if not file.is_file():
        raise Stop(f"the {what} file {path} does not exist: make it (it may be empty)")
    return [line.strip() for line in text_of(file).splitlines() if line.strip()]


def page_text(raw):
    """The words a reader sees on the page, one block per line, plus alt and title text and each link's address."""
    extra = re.findall(r"""\b(?:alt|title|aria-label|placeholder)\s*=\s*["']([^"']*)["']""", raw, re.I)
    body = re.sub(r"(?is)<(script|style)\b.*?</\1>", "\n", raw)
    body = re.sub(r"(?s)<!--.*?-->", "\n", body)
    body = re.sub(r"""(?is)<a\b[^>]*\bhref\s*=\s*["'](https?://[^"']+)["'][^>]*>(.*?)</a>""", r"\2 \1\n", body)
    body = re.sub(r"(?i)<br\s*/?>|</(p|div|li|h[1-6]|td|th|tr|section|article|header|footer|figcaption|dt|dd|blockquote|button|a|summary|label)>", "\n", body)
    body = re.sub(r"(?s)<[^>]+>", " ", body)
    lines = [re.sub(r"\s+", " ", html.unescape(line)).strip() for line in body.splitlines()]
    return [line for line in lines + extra if line]


def fold(text):
    return unicodedata.normalize("NFC", text)


def keywords(text):
    words = re.findall(r"[^\W_]+|£\d+", fold(text).lower())
    return {stem(word) for word in words if (len(word) >= 4 or word.startswith("£") or word.isdigit()) and word not in STOP}


def stem(word):
    for end in ("ing", "ed", "es", "s", "y"):
        if len(word) > len(end) + 3 and word.endswith(end):
            return word[: -len(end)]
    return word


def name_patterns(founder, business, people_file):
    allowed = set(re.findall(r"[^\W\d_]+", fold(business or "")))
    BUSINESS_WORDS.update(allowed)
    names = set()
    for line in read_lines(people_file, "people") + ([founder] if founder else []):
        line = fold(line.strip())
        if not line:
            continue
        names.add(line)
        for part in re.findall(r"[^\W\d_]{3,}", line):
            if part[0].isupper():
                names.add(part)
    names = {name for name in names if name not in allowed}
    patterns = []
    for name in sorted(names):
        variants = "|".join(re.escape(v) for v in {name, name.upper()})
        patterns.append((name, re.compile(r"(?<![\w])(?:" + variants + r")(?![\w])")))
    return patterns


def proposal_patterns(unsure):
    doubts = []
    proposals = []
    for item in unsure:
        prefix = PROPOSAL.match(item)
        if prefix:
            claim = " ".join(fold(item[prefix.end():]).split()).rstrip(".")
            if claim:
                proposals.append(re.compile(rf"(?<!\w){re.escape(claim)}(?!\w)", re.I))
        else:
            doubts.append((item, keywords(item)))
    return doubts, proposals


def scan_proposals(report, where, line, proposals):
    for part in CLAUSE_BREAK.split(" ".join(line.split())):
        if not PROPOSAL.match(part) and any(proposal.search(part) for proposal in proposals):
            report.add(where, f'has a proposal without a "Proposal:" label at the point of use. "{part[:90]}"')


def scan(report, label, lines, week, names, unsure, numbered=True, unchanged=()):
    """Checks every page and vault file shares: names, contact details, banned words, firm claims."""
    doubts, proposals = proposal_patterns(unsure)
    for number, raw in lines:
        line = fold(raw)
        where = f"{label} line {number}" if numbered else label
        for name, pattern in names:
            if pattern.search(line):
                report.add(where, f'names a person ("{name}"): use initials, a role or a count. "{line[:90]}"')
        credit = CREDIT.search(line)
        if credit and not set(credit.group(2, 3)) & BUSINESS_WORDS:
            report.add(where, f'looks like it names a person ("{credit.group(2)} {credit.group(3)}"): credit a book by its title alone, and people by initials or role. "{line[:90]}"')
        if EMAIL.search(line):
            report.add(where, f'has an email address: take it out. "{line[:90]}"')
        if PHONE.search(line):
            report.add(where, f'has a phone number: take it out. "{line[:90]}"')
        for pattern, what in BANNED:
            if pattern.search(line):
                report.add(where, f'has {what}. "{line[:90]}"')
        if week < 22 and re.search(r"\bCRM\b", line):
            report.add(where, f'names the CRM before Week 22. "{line[:90]}"')
        if STATUS.search(line) and not URL.search(line) and not STATUS_OPEN.search(line) \
                and not re.search(r"to find out|\?\s*$", line, re.I):
            report.add(where, f'says posted, published or live with no link on the same line. Add the link the founder gave, or write "Not posted yet" or "Link not given". "{line[:90]}"')
        found = keywords(line)
        for item, words in doubts:
            if len(words) < 2:
                continue
            hits = sum(1 for word in words if word in found)
            if hits >= max(2, -(-len(words) // 2)) and not HEDGES.search(line):
                report.add(where, f'states as settled what the founder was unsure of ("{item[:70]}"). Keep their doubt in the line ("To find out:", "Planned:", "Not confirmed yet:") or leave it out. "{line[:90]}"')
        if proposals:
            scan_proposals(report, where, line, proposals)
    if proposals:
        for number, line in unchanged:
            scan_proposals(report, f"{label} line {number}", fold(line), proposals)


def cmd_page(args):
    week, data = week_of(args.week)
    report = Report()
    path = Path(args.page)
    if not path.is_file():
        raise Stop(f"there is no page at {args.page}: write the page there first")
    raw = text_of(path)
    names = name_patterns(args.founder, args.business, args.people)
    unsure = read_lines(args.unsure, "unsure")
    text = page_text(raw)
    if len(" ".join(text)) < 80:
        report.add("page", "has almost no words a reader can see: build the whole page")
    if re.search(r"\{\{[A-Z0-9_ ]+\}\}", raw):
        report.add("page", "a {{SLOT}} is left: fill it or remove its block")
    if re.search(r"<!--", raw):
        report.add("page", "a comment or the template's guide is left: delete every comment")
    scan(report, "page", list(enumerate(text, 1)), week, names, unsure, numbered=False)
    if data["brand"] and not args.fonts:
        report.add("page", "from Week 4 on, pass --fonts and --colours from design.md")
    fonts = [font.strip() for font in (args.fonts or "").split(",") if font.strip()]
    links = " ".join(re.findall(r"""https://fonts\.googleapis\.com/css2?\?[^"'\s>]+""", raw)).lower()
    faces = " ".join(re.findall(r"@font-face\s*\{[^}]*?font-family\s*:\s*([^;]+);", raw, re.I)).lower()
    policy = " ".join(re.findall(r"""<meta[^>]+http-equiv\s*=\s*["']Content-Security-Policy["'][^>]*content\s*=\s*["']([^"']*)["']""", raw, re.I)).lower()
    for font in fonts:
        if font.replace(" ", "+").lower() not in links and font.lower() not in links and font.lower() not in faces:
            report.add("page", f'does not load the font "{font}" from design.md, so it shows in another font. Add one Google Fonts <link> for the fonts in design.md to the page\'s head')
    if links and policy and ("fonts.googleapis.com" not in policy or "fonts.gstatic.com" not in policy):
        report.add("page", "its Content-Security-Policy blocks Google Fonts, so the fonts never load: add https://fonts.googleapis.com to style-src and https://fonts.gstatic.com to font-src")
    for colour in [c.strip() for c in (args.colours or "").split(",") if c.strip()]:
        if colour.lower() not in raw.lower():
            report.add("page", f"does not use {colour} from design.md")
    report.finish(["PAGE OK: no names, contact details or banned words found, nothing posted without a link, nothing the founder was unsure of stated as settled, the fonts load. Show the page."])


def readme_parts(text):
    """Split README.md into its vault table rows (name, text, literal line) and every other line, with its section."""
    rows, other, section, in_table = [], [], "#", False
    for line in text.splitlines():
        if line.startswith("#"):
            section = line.strip() if line.startswith("##") else "#"
            in_table = line.strip() == VAULT_TABLE
            other.append((section, line))
            continue
        stripped = line.strip()
        cells = [cell.strip() for cell in stripped.strip("|").split("|")] if stripped.startswith("|") else None
        if in_table and cells and len(cells) >= 2 and not set(cells[0]) <= set("-: ") and cells[0].lower() not in ("file", "file name"):
            rows.append((cells[0].strip("`"), cells[1], stripped))
        else:
            other.append((section, line))
    return rows, other


def same_row_text(actual, expected):
    norm = lambda text: re.sub(r"\s+", " ", text.strip().rstrip(".").strip().lower())
    pattern = re.sub(r"<[^>]*>|\\<[^>]*\\>", ".+", re.escape(norm(expected)))
    pattern = re.sub(r"\\<.*?\\>", ".+", pattern)
    return re.fullmatch(pattern, norm(actual)) is not None


def spec_for(data, name):
    for key, spec in data["files"].items():
        if key == name or fnmatch.fnmatch(name, re.sub(r"<[^>]+>", "*", key)):
            return key, spec
    return None, None


def headings_match(lines, template):
    """Every heading of the template appears, in order; repeated sections may repeat."""
    patterns = []
    for heading in template:
        text = re.sub(r"\s+\(.*\)\s*$", "", heading).strip()
        pattern = re.sub(r"\\<[^>]*?\\>|<[^>]*?>", ".+", re.escape(text))
        patterns.append(re.compile("^" + pattern + "$"))
    found = [line.strip() for line in lines if re.match(r"#{1,3} ", line)]
    position, missing = 0, []
    for pattern in patterns:
        hit = next((i for i in range(position, len(found)) if pattern.match(found[i])), None)
        if hit is None:
            missing.append(pattern.pattern.strip("^$").replace("\\", ""))
        else:
            position = hit + 1
    return missing


def changed_lines(before, after):
    out = []
    for op, a1, a2, b1, b2 in difflib.SequenceMatcher(None, before, after, autojunk=False).get_opcodes():
        if op == "equal":
            continue
        if a2 > a1 and b2 > b1:
            out += ["Was:", *before[a1:a2], "Now:", *after[b1:b2]]
        elif b2 > b1:
            out += ["Added:", *after[b1:b2]]
        else:
            out += ["Taken out:", *before[a1:a2]]
        out.append("")
    return out[:-1] if out and out[-1] == "" else out


def manifest_of(save):
    return save.parent / f"{save.name}.shown.json"


def saved_marker(save):
    return save.parent / f"{save.name}.saved"


def digest(folder):
    files = {}
    for path in sorted(folder.rglob("*")):
        if path.is_file() and path.name != ".DS_Store":
            files[path.relative_to(folder).as_posix()] = hashlib.sha256(path.read_bytes()).hexdigest()
    return files


def base_hashes(folder, paths):
    if not folder.is_dir():
        raise Stop(f"missing vault read at {folder}")
    hashes = {}
    for name in paths:
        path = folder / name
        hashes[name] = hashlib.sha256(path.read_bytes()).hexdigest() if path.exists() else None
    return hashes


def cmd_before_push(args):
    week, _ = week_of(args.week)
    save = Path(args.save)
    current = Path(args.current)
    record = manifest_of(save)
    if not record.is_file():
        raise Stop("show the save and get a yes before pushing")
    shown = json.loads(record.read_text(encoding="utf-8"))
    if shown.get("week") != week or "base" not in shown:
        raise Stop("show a fresh preview against main and ask again")
    if current.resolve() in (Path(shown["main"]).resolve(), save.resolve()):
        raise Stop("read main again into a separate empty folder")
    files = digest(save)
    if files != shown["files"]:
        raise Stop("the files changed after the founder saw them. Show the revised preview and ask again")
    current_hashes = base_hashes(current, files)
    changed = [name for name in files if current_hashes[name] != shown["base"][name]]
    if changed:
        raise Stop("changed on main: " + ", ".join(changed) +
                   ". Rebuild on the current text, show the revised lines and ask for a fresh yes")
    print("BASE OK. The vault files still match the base of the preview.")


def cmd_preview(args):
    week, data = week_of(args.week)
    report = Report()
    save = Path(args.save)
    main = Path(args.main)
    if main.resolve() == save.resolve():
        raise Stop("keep the original vault files in a folder separate from the proposed save")
    if not save.is_dir():
        raise Stop(f"there is no save folder at {args.save}: write the files you will save there first")
    names = name_patterns(args.founder, args.business, args.people)
    unsure = read_lines(args.unsure, "unsure")
    files = [p for p in sorted(save.rglob("*")) if p.is_file() and p.name != ".DS_Store"]
    rel = [p.relative_to(save).as_posix() for p in files]
    if "README.md" not in rel:
        report.add("README.md", "every save adds or updates README.md: put it in the save folder")
    if week != 0 and not [name for name in rel if name != "README.md"]:
        report.add("save", f"holds only README.md: Week {week} saves {', '.join(data['files'])}")
    shown = []
    for path, name in zip(files, rel):
        before_path = main / name if main else None
        # Git stores line feeds, so Windows line endings here could never match the read-back.
        if data["code"] and not name.lower().endswith(PICTURES) and b"\r\n" in path.read_bytes() \
                and not (before_path.is_file() and b"\r\n" in before_path.read_bytes()):
            report.add(name, "has Windows line endings, which GitHub's copy will not have: write it again with line feeds only")
        if name == "README.md":
            before = text_of(before_path).splitlines() if before_path and before_path.is_file() else None
            check_readme(report, week, data, save, before, text_of(path).splitlines(), names, unsure)
            continue
        key, spec = spec_for(data, name)
        if spec is None:
            report.add(name, f"is not a file Week {week} saves ({', '.join(data['files']) or 'README.md only'})")
            continue
        if name.lower().endswith(PICTURES):
            shown.append(("picture", name, None))
            continue
        lines = text_of(path).splitlines()
        if not any(line.strip() for line in lines):
            report.add(name, "is empty: write the file, with every gap marked as still open")
            continue
        if name.lower().endswith(".svg"):
            visible = [(n, t) for n, t in enumerate(re.findall(r"(?s)<text[^>]*>(.*?)</text>", "\n".join(lines)), 1)]
            scan(report, name, visible, week, names, unsure, numbered=False)
            shown.append(("full", name, lines))
            continue
        before = text_of(before_path).splitlines() if before_path and before_path.is_file() else None
        if len(lines) > spec["max"]:
            report.add(name, f"is {len(lines)} lines: Week {week} allows up to {spec['max']}. Shorten it")
        missing = headings_match(lines, spec["headings"])
        if missing:
            report.add(name, "is missing these headings, in this order: " + "; ".join(missing))
        old = set(before or [])
        scan(report, name, [(n, t) for n, t in enumerate(lines, 1) if t not in old], week, names, unsure,
             unchanged=((n, t) for n, t in enumerate(lines, 1) if t in old))
        if before_path.is_file() and before_path.read_bytes() == path.read_bytes():
            report.add(name, "has no change from the vault: leave it out of the save")
        shown.append(("full", name, lines))
    if report.problems:
        report.finish([])
    manifest_of(save).write_text(json.dumps({
        "week": week, "files": digest(save), "main": str(main.resolve()), "base": base_hashes(main, rel),
    }, indent=1), encoding="utf-8")
    saved_marker(save).unlink(missing_ok=True)
    out = ["PREVIEW OK. Say the week's save line, then paste everything between the two marker lines, exactly as it is, and ask for their yes.",
           "----- show from here -----"]
    pictures = []
    for kind, name, body in shown:
        if kind == "picture":
            out.append(f"`{name}`, picture SHA-256 {hashlib.sha256((save / name).read_bytes()).hexdigest()}")
            pictures.append(name)
        else:
            out += [f"`{name}`", "```", *body, "```"]
    out += readme_shown(week, save, main)
    out.append("----- to here -----")
    if pictures:
        out.append("Display each complete image from the save folder alongside its fingerprint: " + ", ".join(pictures) + ".")
    report.finish(out)


def check_readme(report, week, data, save, before, after, names, unsure):
    if not any(line.startswith("# ") for line in after):
        report.add("README.md", "has no title line: it starts with # and the business name")
    rows_after, other_after = readme_parts("\n".join(after))
    keys = [row[0] for row in rows_after]
    for name in sorted({k for k in keys if keys.count(k) > 1}):
        report.add("README.md", f"has two rows for {name}: keep one")
    new_lines = [(n, t) for n, t in enumerate(after, 1) if t not in set(before or [])]
    scan(report, "README.md", new_lines, week, names, unsure)
    if before is None:
        if week != 0:
            report.add("README.md", "put the current README.md from the vault in the main folder, so the change can be checked and shown")
        return
    if week == 0:
        title = next((i for i, line in enumerate(before) if line.startswith("# ")), None)
        if title is None:
            kept = bool(after) and after[0].startswith("# ") and after[1:] == before
        else:
            kept = (len(before) == len(after) and after[title].startswith("# ")
                    and before[:title] == after[:title] and before[title + 1:] == after[title + 1:])
        if not kept:
            report.add("README.md", "Week 0 changes only the business heading. Keep every other line and row")
        return
    rows_before, other_before = readme_parts("\n".join(before))
    sections = README_SECTIONS.get(week, ())
    table_start = not any(line.strip() == VAULT_TABLE for line in before)
    def kept(parts):
        return [line for section, line in parts if section not in sections and line.strip()
                and not (table_start and (line.strip() == VAULT_TABLE or line.strip().startswith("|")))]
    if kept(other_before) != kept(other_after):
        diff = [line for line in difflib.unified_diff(kept(other_before), kept(other_after), lineterm="", n=0)
                if line[:1] in "+-" and line[:3] not in ("+++", "---")]
        report.add("README.md", "changes lines outside this week's rows. Keep every other line as it is: " + " | ".join(diff[:4]))
    before_files = [row[0] for row in rows_before]
    after_files = [row[0] for row in rows_after]
    old_rows = {row[0]: row for row in rows_before}
    if [n for n in after_files if n in before_files] != [n for n in before_files if n in after_files]:
        report.add("README.md", "moves existing rows. Keep the rows in the order the files were first saved")
    added = [n for n in after_files if n not in before_files]
    if added and after_files[-len(added):] != added:
        report.add("README.md", "adds a row above older ones: new rows go at the end of the table")
    if [n for n in before_files if n not in after_files]:
        report.add("README.md", "drops a row: keep every row that was there")
    saved_files = {p.relative_to(save).as_posix() for p in save.rglob("*") if p.is_file() and p.name not in (".DS_Store", "README.md")}
    for name, text, line in rows_after:
        if name in old_rows and old_rows[name][2] != line and name not in saved_files:
            report.add("README.md", f"changes the row for {name}, which this save does not change: keep it as it was")
    for name in sorted(saved_files):
        key, spec = spec_for(data, name)
        row = next((r for r in rows_after if r[0] == name), None)
        if row is None:
            report.add("README.md", f"has no row for {name} under {VAULT_TABLE}")
            continue
        expected = data["rows"].get(key) if key else None
        unchanged = name in old_rows and old_rows[name][2] == row[2]
        if name == "offer.md" and week in (7, 12):
            link = text_of(save / name).partition("\n## Link\n")[2].strip()
            public = re.fullmatch(r"Public link: https://\S+(?: \(Offer page tab\))?", link)
            if not public and (week == 7 or "public link" in row[1].lower()):
                expected = "My offer page's words and its link"
                unchanged = False
        if expected and not same_row_text(row[1], expected) and not unchanged:
            report.add("README.md", f'the row for {name} must read "{expected}", word for word. It reads "{row[1]}"')


def readme_shown(week, save, main):
    after = text_of(save / "README.md").splitlines() if (save / "README.md").is_file() else []
    before = text_of(main / "README.md").splitlines() if main and (main / "README.md").is_file() else None
    if before is None or week == 0:
        return ["`README.md`", "```", *after, "```"]
    diff = changed_lines(before, after)
    return [f"`README.md`, the lines that change:", "```", *diff, "```"] if diff else []


def gh_read(repo, name):
    try:
        result = subprocess.run(["gh", "api", "-H", "Accept: application/vnd.github.raw",
                                 f"repos/{repo}/contents/{name}"], capture_output=True, timeout=60)
    except (OSError, subprocess.SubprocessError):
        return None
    return result.stdout if result.returncode == 0 else None


def cmd_saved(args):
    week, data = week_of(args.week)
    save = Path(args.save)
    record = manifest_of(save)
    report = Report()
    if not record.is_file():
        report.add("save", "these files were never shown: run the preview check, show its output and wait for a yes")
        report.finish([])
    try:
        shown = json.loads(record.read_text(encoding="utf-8"))
        files = shown["files"]
    except (ValueError, KeyError, TypeError):
        raise Stop("the record of what was shown is damaged: run the preview check again and show it again")
    if shown.get("week") != week:
        report.add("save", f"what was shown was for Week {shown.get('week')}: run the preview check for Week {week}")
    if args.back and Path(args.back).resolve() == save.resolve():
        report.add("save", "the read-back folder is the save folder: read each file from GitHub into an empty folder of its own")
    if digest(save) != files:
        report.add("save", "the files changed after the founder saw them. Run the preview check again, show the new version and wait for a yes. Nothing that was not shown is saved")
    for name in files:
        mine_path = save / name
        if not mine_path.is_file():
            report.add(name, "is no longer in the save folder")
            continue
        mine = mine_path.read_bytes()
        if args.repo:
            theirs = gh_read(args.repo, name)
        else:
            back = Path(args.back) / name
            theirs = back.read_bytes() if back.is_file() else None
        if theirs is None:
            report.add(name, "was not read back from the default branch. Read it, then run this check again")
            continue
        if name.lower().endswith(PICTURES):
            if mine != theirs:
                report.add(name, "on the default branch is not the picture you showed")
            continue
        if mine != theirs:
            a = mine.decode("utf-8", errors="replace").replace("\r\n", "\n").splitlines()
            b = theirs.decode("utf-8", errors="replace").replace("\r\n", "\n").splitlines()
            if a == b:
                report.add(name, "on the default branch differs from what you showed in its encoding or line endings")
                continue
            first = next((i for i in range(max(len(a), len(b))) if (a[i:i + 1] or [None]) != (b[i:i + 1] or [None])), 0)
            shown_line = a[first] if first < len(a) else "(nothing)"
            saved_line = b[first] if first < len(b) else "(nothing)"
            report.add(name, f'on the default branch differs from what you showed, at line {first + 1}: shown "{shown_line[:70]}", saved "{saved_line[:70]}"')
    if report.problems:
        print("NOT SAVED AS SHOWN. Say only this to the founder, in one line: which file on GitHub is not what you showed them, and that the week stays open. Never say saved or merged.")
        print("\n".join(report.problems))
        sys.exit(1)
    saved_marker(save).write_text(json.dumps({"week": week, "files": files}), encoding="utf-8")
    if data.get("code"):
        print('VAULT SAVED OK: every vault file on the default branch matches what the founder saw. For the app, run "lab_check.py app --after" and use its words.')
    else:
        print("SAVED OK: every file on the default branch matches what the founder saw. Say this, then a link to each file, and nothing about how you checked:")
        print("Great. Saved and merged into your vault on GitHub.")
    sys.exit(0)


def git(app, *words, check=False, input_bytes=None):
    result = subprocess.run(["git", "-C", str(app), *words], input=input_bytes, capture_output=True)
    if check and result.returncode:
        raise Stop(f"git {words[0]} failed in {app}: {result.stderr.decode(errors='replace').strip()[:200]}")
    return result


def app_changes(app):
    """Every path that differs from origin/main: committed on this branch, staged, unstaged or untracked."""
    paths = set()
    out = git(app, "diff", "--name-only", "-z", "origin/main", check=True).stdout.decode()
    paths |= {p for p in out.split("\0") if p}
    out = git(app, "ls-files", "--others", "--exclude-standard", "-z", check=True).stdout.decode()
    paths |= {p for p in out.split("\0") if p}
    return sorted(paths)


def blob(app, path):
    file = app / path
    if not file.is_file():
        return "deleted"
    # As Git saves it: a file written on Windows is stored with plain line endings.
    return git(app, "hash-object", "--", path, check=True).stdout.decode().strip()


def where_origin(app):
    origin = git(app, "remote", "get-url", "origin").stdout.decode().strip()
    if re.match(r"(https://|ssh://git@|git@)github\.com[/:]", origin):
        return "github"
    if origin and not re.match(r"[\w+.-]+://|[\w.-]+@", origin):
        return "computer"
    return "elsewhere"


def check_first_journey_manifest(app):
    epic = app / "docs/epics/epic-2"
    manifest = epic / "page.json"
    if not manifest.is_file() or manifest.resolve() != manifest:
        raise Stop("write the current first journey manifest at docs/epics/epic-2/page.json")
    data = json.loads(text_of(manifest))
    screens = data.get("screens") if isinstance(data, dict) else None
    if not isinstance(screens, list) or not 3 <= len(screens) <= 6:
        raise Stop("the first journey manifest needs three to six current screenshots")
    captures = set()
    for index, screen in enumerate(screens, 1):
        image = screen.get("image") if isinstance(screen, dict) else None
        image = Path(image) if isinstance(image, str) else Path()
        capture = (epic / image).resolve()
        if (image.is_absolute() or capture.parent != epic / "screens" or capture in captures
                or not capture.is_file() or capture.stat().st_size == 0):
            raise Stop(f"first journey screenshot {index} must be a distinct file in this app's epic-2/screens folder")
        captures.add(capture)


def reviewed_app_page(app, week_arg, checked_copy):
    week, data = week_of(week_arg)
    if not data["code"]:
        raise Stop("the app page check is for Code weeks")
    path = f"docs/week-{week}.html"
    page = app / path
    checked = Path(checked_copy).resolve()
    if not page.is_file() or page.resolve() != page:
        raise Stop(f"render the current build page at {path} in your app")
    if not checked.is_file() or checked.is_relative_to(app):
        raise Stop("copy the current build page into this session's working folder and run the page check there")
    content = checked.read_bytes()
    if not content or page.read_bytes() != content:
        raise Stop(f"{path} differs from the checked page. Check and show the current page before the save")
    if week == 15:
        check_first_journey_manifest(app)
    return path, content


def cmd_app(args):
    app = Path(args.app or ".").resolve()
    if git(app, "rev-parse", "--is-inside-work-tree").returncode:
        raise Stop(f"{app} is not the app's folder: run this in the app's folder")
    record = Path(args.record)
    page = reviewed_app_page(app, *args.page) if args.page else None
    fetched = git(app, "fetch", "-q", "origin").returncode == 0
    if not args.after:
        if not fetched:
            raise Stop("the app's main copy could not be reached: say in one line that its code cannot be saved yet")
        report = Report()
        changed = app_changes(app)
        kept = [p for p in changed if not NEVER_SAVE.search(p)]
        hashes = {p: blob(app, p) for p in kept}
        if page:
            path, checked = page
            if (app / path).read_bytes() != checked:
                raise Stop(f"{path} changed during the check. Show the revised page and save preview")
            hashes[path] = git(app, "hash-object", "--no-filters", "--stdin",
                               check=True, input_bytes=checked).stdout.decode().strip()
            if path not in kept:
                base = git(app, "rev-parse", "-q", "--verify", f"origin/main:{path}").stdout.decode().strip()
                if base != hashes[path]:
                    raise Stop(f"{path} must be included among the app files to save")
        record.parent.mkdir(parents=True, exist_ok=True)
        record.write_text(json.dumps(hashes, indent=1), encoding="utf-8")
        lines = ["APP FILES. Show this whole list under \"In your app\", one file a line, nothing grouped or left out. Add only these files:"]
        lines += [f"- `{p}`" + (" (taken out)" if not (app / p).exists() else "") for p in kept] or ["- (no changes)"]
        if page and page[0] not in kept:
            lines.append(f"The checked page `{page[0]}` is already in the app's main copy. Its bytes will be checked again after the save.")
        if len(kept) < len(changed):
            lines.append("Never add these, which stay on this computer: " + ", ".join(p for p in changed if NEVER_SAVE.search(p)))
        place = where_origin(app)
        lines.append("The app's main copy is on GitHub: once saved, the page's link is its file there." if place == "github" else
                     "The app's main copy is not on GitHub: the page has no GitHub link, and nothing about the app may say GitHub.")
        report.finish(lines)
    if not record.is_file():
        raise Stop("there is no record of the app files shown: run the app check before the save")
    shown = json.loads(record.read_text(encoding="utf-8"))
    if not fetched:
        print("APP NOT CONFIRMED. Say: \"I couldn't check your app's main copy, so its code isn't confirmed as saved yet.\" Never say it is saved.")
        sys.exit(1)
    missing = []
    for path, want in shown.items():
        got = git(app, "rev-parse", "-q", "--verify", f"origin/main:{path}").stdout.decode().strip()
        if (want == "deleted" and got) or (want != "deleted" and got != want):
            missing.append(path)
    if missing:
        print("APP NOT SAVED AS SHOWN. Say: \"Your app's code is not saved yet: " + str(len(missing)) + " of the files I showed you are not in its main copy.\" Never say it is saved.")
        print("Not there: " + ", ".join(missing[:10]))
        sys.exit(1)
    place = where_origin(app)
    if place == "github":
        print("APP SAVED OK. Use these words for the app:")
        print("your app's code is saved on GitHub")
    elif place == "computer":
        print("APP SAVED OK, ON THIS COMPUTER ONLY: its main copy is a folder on this computer, not GitHub. Never say GitHub for the app. Use these words for the app:")
        print("your app's code is saved in its main copy on this computer, not on GitHub")
    else:
        print("APP SAVED OK, NOT ON GITHUB: its main copy is not on GitHub. Never say GitHub for the app. Use these words for the app:")
        print("your app's code is saved in its main copy, which is not on GitHub")
    sys.exit(0)


def cmd_close(args):
    week, data = week_of(args.week)
    done = args.done
    if done and args.save:
        marker = saved_marker(Path(args.save))
        if not marker.is_file():
            done = False
            print("NOT DONE: the saved check has not passed for this save, so the week cannot close.")
    if done:
        print("CLOSE. Make this the last line of your reply, word for word, with nothing after it:")
        print(data["close"])
    else:
        print("STILL OPEN. Say in one line what is left, then make this the last line of your reply, word for word, with nothing after it:")
        print(f"Week {week} is still open.")
    sys.exit(0)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="command", required=True)
    shared = argparse.ArgumentParser(add_help=False)
    shared.add_argument("--founder")
    shared.add_argument("--business")
    shared.add_argument("--people", required=True)
    shared.add_argument("--unsure", required=True)
    page = sub.add_parser("page", parents=[shared])
    page.add_argument("week")
    page.add_argument("page")
    page.add_argument("--fonts")
    page.add_argument("--colours")
    preview = sub.add_parser("preview", parents=[shared])
    preview.add_argument("week")
    preview.add_argument("save")
    preview.add_argument("--main", required=True)
    before_push = sub.add_parser("before-push")
    before_push.add_argument("week")
    before_push.add_argument("save")
    before_push.add_argument("--current", required=True)
    saved = sub.add_parser("saved")
    saved.add_argument("week")
    saved.add_argument("save")
    where = saved.add_mutually_exclusive_group(required=True)
    where.add_argument("--back")
    where.add_argument("--repo")
    app = sub.add_parser("app")
    app.add_argument("app", nargs="?")
    app.add_argument("--record", required=True)
    app_mode = app.add_mutually_exclusive_group()
    app_mode.add_argument("--after", action="store_true")
    app_mode.add_argument("--page", nargs=2, metavar=("WEEK", "CHECKED_COPY"))
    close = sub.add_parser("close")
    close.add_argument("week")
    close.add_argument("--save")
    state = close.add_mutually_exclusive_group(required=True)
    state.add_argument("--done", action="store_true")
    state.add_argument("--open", action="store_true")
    args = parser.parse_args()
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8")
    try:
        {"page": cmd_page, "preview": cmd_preview, "before-push": cmd_before_push,
         "saved": cmd_saved, "app": cmd_app, "close": cmd_close}[args.command](args)
    except Stop as stop:
        print(f"CHECK STOPPED: {stop}. Fix that and run the check again. If you cannot, say in one line which step could not be checked; the week stays open.")
        sys.exit(2)
    except (OSError, ValueError) as error:
        print(f"CHECK STOPPED: {type(error).__name__}: {error}. Say in one line which step could not be checked; the week stays open.")
        sys.exit(2)


if __name__ == "__main__":
    main()
