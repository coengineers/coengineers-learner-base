#!/usr/bin/env python3
"""Maintainer: vendor reviewed Ship skills so learner app copies work in Code.

No network, producer credential or learner file operation is required. Run against
an exact, clean plugin checkout before publishing the reviewed base version.
"""
import argparse
import fnmatch
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

TASKS = ["product-prd-builder", "app-make-it-yours", "feature-planner", "feature-builder",
         "feature-checker", "uat-builder", "go-live", "product-hardener", "pilot-reviewer"]
SKILLS = TASKS + [f"start-week-{week}" for week in range(13, 22)] + ["start-my-app"]

# Changes this template makes to the plugin's words, applied after every copy so a re-vendor keeps them.
# Each edit names the files it changes (globs under .claude/skills/), the exact text it expects once in
# each of them, and the text that replaces it. An old text that is missing, or found more than once,
# stops the vendor run: the plugin changed, so look at the edit again. The words must be true for
# every course that uses this template.
BUILD_WEEKS = ["start-week-1[4-9]/SKILL.md", "start-week-2[01]/SKILL.md"]

TEMPLATE_EDITS = [
    {"why": "Help that is true for every course",
     "files": BUILD_WEEKS + ["start-my-app/SKILL.md"],
     "old": '. Ask at Saturday office hours in Everyday with this message."',
     "new": '. Bring this message to office hours."'},
    {"why": "Weeks 15 to 21 run on a Windows PC too",
     "files": ["start-week-1[6-9]/SKILL.md", "start-week-2[01]/SKILL.md"],
     "old": 'On Windows, reply only "This week runs on a Mac for now. Ask at Saturday office hours in Everyday about Windows." and stop.\n\n',
     "new": ""},
    {"why": "Start the app in the background with Node, in any shell",
     "files": BUILD_WEEKS,
     "old": "`mkdir -p .local && nohup node scripts/start-local.mjs > .local/start.log 2>&1 &`",
     "new": "`node scripts/start-local.mjs --background`"},
    {"why": "Start the Stripe listener in the background with Node, in any shell",
     "files": ["start-week-17/SKILL.md"],
     "old": "`nohup node scripts/stripe-local.mjs listen > .local/stripe.log 2>&1 &`",
     "new": "`node scripts/stripe-local.mjs listen --background`"},
    {"why": "start my app in the background with Node",
     "files": ["start-my-app/SKILL.md"],
     "old": '2. Run `node scripts/start-local.mjs` in the background. It prints each step in plain words. The first start can take a few minutes. Wait for the line "Your app is running: http://127.0.0.1:4310".',
     "new": '2. Run `node scripts/start-local.mjs --background`. It returns at once and writes each step in plain words to `.local/start.log`. The first start can take a few minutes. Wait for the line "Your app is running: http://127.0.0.1:4310" there.'},
    {"why": "Week 14 on a Mac or a Windows PC, and the Challenge page",
     "files": ["start-week-14/SKILL.md"],
     "old": '''This week runs in Claude Code, on the founder's Mac, in the folder they picked. If you cannot run commands on this computer, reply with exactly this and stop:

"This week runs in Claude Code. Open the Claude desktop app, choose Code, then This computer, pick an empty folder, and paste the line from the Do page."

On Windows, reply only "This week runs on a Mac for now. Ask at Saturday office hours in Everyday about Windows." and stop.

From the Do page's paste line, you may already have signed in and cloned. Check these in order and fix what you can, with a line to the founder only when they must do something:

1. **Git.** `git --version`. Missing: run `xcode-select --install` and say "Apple's tools give me Git, which keeps track of every change to your app. Please press Install on Apple's window and tell me when it has finished." Wait, then check again.
2. **GitHub.** `gh auth status`. The GitHub CLI missing: put the official release for this Mac's chip in the founder's own folder (no admin password) and add it to their shell profile. Not signed in:''',
     "new": '''This week runs in Claude Code, on the founder's computer (a Mac or a Windows PC), in the folder they picked. If you cannot run commands on this computer, reply with exactly this and stop:

"This week runs in Claude Code. Open the Claude desktop app, choose Code, then This computer, pick an empty folder, and paste the line from the Challenge page."

From the Challenge page's paste line, you may already have signed in and cloned. Check these in order and fix what you can, with a line to the founder only when they must do something. On Windows, a check that fails may mean the tool is installed but this session started before it: a new Claude Code session finds it.

1. **Git.** `git --version`. Missing on a Mac: run `xcode-select --install` and say "Apple's tools give me Git, which keeps track of every change to your app. Please press Install on Apple's window and tell me when it has finished." Wait, then check again. Missing on Windows: run `winget install --id Git.Git -e` and say "I'm installing Git, which keeps track of every change to your app. If Windows asks to allow it, press **Yes**. When it has finished, close the Claude app, open it again, choose **Code**, pick this folder and paste the line from the Challenge page again." Then stop.
2. **Python**, which runs the checks: `python3 --version` on a Mac (it comes with Apple's tools), `python --version` on Windows. Missing on Windows: say "If Windows asks to allow an install, press **Yes**.", run `winget install --id Python.Python.3.13 -e --scope user`, then check in a new shell.
3. **GitHub.** `gh auth status`. The GitHub CLI missing: put the official release for this computer and its chip in the founder's own folder (no admin password) and add that folder to their PATH (a Mac: their shell profile; Windows: their user PATH). Not signed in:'''},
    {"why": "Week 14 numbering after the Python check",
     "files": ["start-week-14/SKILL.md"],
     "old": "\n3. **Private.** `gh repo view",
     "new": "\n4. **Private.** `gh repo view"},
    {"why": "Week 14 numbering after the Python check",
     "files": ["start-week-14/SKILL.md"],
     "old": "\n4. **The copy.** The app is in this folder",
     "new": "\n5. **The copy.** The app is in this folder"},
    {"why": "Week 14 numbering after the Python check",
     "files": ["start-week-14/SKILL.md"],
     "old": "\n5. **Who saves.** For the app folder only",
     "new": "\n6. **Who saves.** For the app folder only"},
    {"why": "Week 14 installs on a Mac or a Windows PC",
     "files": ["start-week-14/SKILL.md"],
     "old": '''Use the official build for this Mac's chip.
   - Node 22.19 or newer: "May I install Node, the program that runs your app's code on this computer?" Put it in the founder's own folder (no admin password) and add it to their shell profile.
   - Docker Desktop: "May I download Docker Desktop? It's a free program that runs your app's data on this computer, and it needs to be open while you build." Download and open the installer. "Please drag Docker into Applications, open it from there and accept its terms. Tell me when it says it is running." Wait until `docker info` works. Installed but closed: "Open Docker Desktop, then tell me."
   - pnpm 10.33.2, which fetches the code your app is built from: `npm install -g pnpm@10.33.2` (with Node in their own folder it needs no admin password). Check `pnpm --version` in a new shell.''',
     "new": '''Use the official build for this computer and its chip.
   - Node 22.19 or newer: "May I install Node, the program that runs your app's code on this computer?" A Mac: put it in the founder's own folder (no admin password) and add it to their shell profile. Windows: the official zip for this PC's chip, unpacked in the founder's own folder and added to their user PATH.
   - Docker Desktop: "May I download Docker Desktop? It's a free program that runs your app's data on this computer, and it needs to be open while you build." Download and open the installer. A Mac: "Please drag Docker into Applications, open it from there and accept its terms. It asks for your computer's password once, and you can skip its sign-in. Tell me when it says it is running." Windows: "Please press **Yes** if Windows asks, and keep the choices it offers, WSL 2 included. If it asks you to restart, restart, then open the Claude app, choose **Code**, pick this folder and type start week 14. Then open Docker Desktop and accept its terms; you can skip its sign-in. Tell me when it says **Engine running**." Wait until `docker info` works. Installed but closed: "Open Docker Desktop, then tell me."
   - pnpm 10.33.2, which fetches the code your app is built from: `npm install -g pnpm@10.33.2` (with Node in their own folder it needs no admin password; on Windows, also add npm's folder to the user PATH if `pnpm` is not found). Check `pnpm --version` in a new shell.'''},
    {"why": "The Challenge page, not the Do page",
     "files": ["app-make-it-yours/SKILL.md"],
     "old": "paste the line from the Do page.",
     "new": "paste the line from the Challenge page."},
    {"why": "The Challenge page, not the Do page",
     "files": ["*/references/vault-save.md", "*/references/code-save.md"],
     "old": "as the Do page says it:",
     "new": "as the Challenge page says it:"},
    {"why": "The Challenge page, not the Do page",
     "files": ["start-week-17/SKILL.md"],
     "old": "Follow the step on the Do page to make a free Stripe account",
     "new": "Follow the step on the Challenge page to make a free Stripe account"},
    {"why": "The Challenge page, not the Do page",
     "files": ["start-week-19/SKILL.md"],
     "old": "as the Do page shows, then tell me.",
     "new": "as the Challenge page shows, then tell me."},
    {"why": "Week 17 screenshot keys on a Mac or a Windows PC",
     "files": ["start-week-17/SKILL.md"],
     "old": "on a Mac press Shift, Command and 4, then drag over the page.",
     "new": "on a Mac press Shift, Command and 4; on Windows press the Windows key, Shift and S; then drag over the page."},
    {"why": "Week 19: staging sign-in emails reach only the Supabase team",
     "files": ["start-week-19/SKILL.md"],
     "old": "- Sign-in emails from staging go only to addresses you control.",
     "new": "- Sign-in emails from staging reach only the people in your Supabase account."},
    {"why": "Week 19: staging sign-in emails reach only the Supabase team",
     "files": ["start-week-19/SKILL.md"],
     "old": 'The first time: "Choose Create an account with an address you can open. Staging sends a real email to confirm it."',
     "new": 'The first time: "Choose **Create an account** with the email you use for Supabase. Staging sends a real email to confirm it, and for now it only reaches you."'},
    {"why": "Week 13 names both computers",
     "files": ["*/references/week-13-session.md", "*/scripts/lab_check.py"],
     "old": "You'll need the Claude desktop app on a Mac.",
     "new": "You'll need the Claude desktop app on a Mac or a Windows PC."},
    {"why": "Week 21's done test: I can join it as a new member",
     "files": ["*/references/week-13-session.md"],
     "old": "a new member can join and use it at my own address, and production.md says how to go back",
     "new": "I can join it as a new member at my own address and use it, and production.md says how to go back"},
    {"why": "The checks on Windows",
     "files": ["*/references/session-rules.md"],
     "old": "The checks, with `<skill>` this skill's folder and N the week:\n",
     "new": "On Windows, run each Python script in these files with `python -X utf8` in place of `python3`, and compare folders with `git diff --no-index --quiet` in place of `diff -r`.\n\nThe checks, with `<skill>` this skill's folder and N the week:\n"},
    {"why": "Week 21's done test: I can join it as a new member",
     "files": ["start-week-21/SKILL.md"],
     "old": "- **Done test:** My app is live at my own address, a new member can join and use it, and production.md says how to go back.",
     "new": "- **Done test:** My app is live at my own address, I can join it as a new member and use it, and production.md says how to go back."},
    {"why": "Week 21's done test: I can join it as a new member",
     "files": ["start-week-21/SKILL.md"],
     "old": "## Done test\nMy app is live at my own address, a new member can join and use it, and production.md says how to go back.",
     "new": "## Done test\nMy app is live at my own address, I can join it as a new member and use it, and production.md says how to go back."},
    {"why": "Week 21: what a domain costs",
     "files": ["start-week-21/SKILL.md"],
     "old": 'No domain: "You can buy one in Cloudflare, under **Domain Registration**. You pay; I never do. Tell me when it\'s yours."',
     "new": 'No domain: "You can buy one in Cloudflare, under **Domain Registration**. It costs a few pounds a year, and Cloudflare asks for a card. You pay; I never do. Tell me when it\'s yours."'},
    {"why": "Week 21: a privacy notice and terms before real members",
     "files": ["start-week-21/SKILL.md"],
     "old": '- Who joins first to check it: "You, with your own email address."\n',
     "new": '- Who joins first to check it: "You, with your own email address."\n- A privacy notice and terms: "Before real members join, your app needs a privacy notice and terms. I\'d write both from your vault, as two pages in your app. Right?"\n'},
    {"why": "Week 21: a privacy notice and terms before real members",
     "files": ["start-week-21/SKILL.md"],
     "old": "The version that worked, written down, so we can go back.\n",
     "new": "The version that worked, written down, so we can go back.\n<Only on their yes: A privacy notice and terms, written from your vault.>\n"},
    {"why": "Week 21: a privacy notice and terms before real members",
     "files": ["start-week-21/SKILL.md"],
     "old": "A no: stop the live steps and ask what to change. A retry needs a new yes.\n\n1. **Checks first.**",
     "new": '''A no: stop the live steps and ask what to change. A retry needs a new yes.

**Privacy notice and terms**, on their yes, before the checks: write a `/privacy` page and a `/terms` page in the founder's brand, from `offer-facts.md`, `product.md` and what the app keeps (accounts, files, payments through Stripe, sign-up emails), with the business name and a contact email, and link both from the sign-in page. Show both in full before the save. Say once: "A UK business that keeps members' details may need to pay the ICO's data protection fee. ico.org.uk/fee tells you in a few minutes." They go live with the app.

1. **Checks first.**'''},
    {"why": "Week 21: paying in your live app is a real charge, and email",
     "files": ["start-week-21/SKILL.md"],
     "old": '''6. **The join.** "Open <your address> signed out, join as a new member and use the app. Tell me how it went." Any real payment is the founder's own; or they stop at the payment step and say so. Ask whether the sign-up email arrived. Supabase's own sender reaches only your Supabase team: say in one line that real members need an email sender before any invitation, and write it in `production.md` as still to do.''',
     "new": '''6. **The join.** "Open <your address> signed out, join as a new member and use the app. Paying here is a real charge on your card: stop at the payment page, or pay and refund yourself in Stripe under **Payments**. Tell me how it went." Ask whether the sign-up email arrived. Supabase's own sender reaches only your Supabase team, so nobody else can finish joining until step 8.'''},
    {"why": "Week 21: an email sender for real members, and the free plan's pause",
     "files": ["start-week-21/SKILL.md"],
     "old": "No version's join has passed: the way back is not proven, and the week stays open.\n",
     "new": '''No version's join has passed: the way back is not proven, and the week stays open.
8. **Sign-up emails for real members**, once the live app answers at the domain. "Sign-up emails reach only you for now. Real members need them from your own address. Resend sends them: free for up to 100 a day, then from $20 a month. Shall we set it up? It takes about ten minutes." No domain yet, or a no: write "Sign-up emails: still to do" in `production.md`. On yes, one at a time:
   - "Make a free account at resend.com. Open **Domains**, press **Add domain**, type <domain> and choose the Ireland region. Press **Sign in to Cloudflare** and allow it, so it adds Resend's records to your domain (no button: add each record Resend shows in Cloudflare, under **DNS**). Tell me when Resend shows **Verified**. It can take a few minutes."
   - "Open **API Keys**, press **Create API key**, name it after your app, choose **Sending access** and your domain, press **Add** and copy the key." Then `node scripts/deploy-hosted.mjs key-file --target production --name resend`: "I've opened a file. Paste the key after the equals sign, save and close the file, then tell me." Never read it out. A key pasted in the chat: "Please delete that from this chat. I'll open the file for it." and never use it.
   - `email --from hello@<domain> --sender "<app name>" --to <the founder's own email>`, with its own yes: "I'm about to send your app's sign-up emails from hello@<domain>, through Resend, and send you one test email. Shall I?" Then ask whether it arrived, and: "Ask someone you know to join, or join again with another address of yours. The email should arrive within a minute."
   - Write the sender in `production.md` under Checks on the live app.
9. **The free plan.** Say once: "Your live app is on Supabase's free plan. If nobody opens it for a week, Supabase pauses it. Before you invite members, choose a paid Supabase plan (from $25 a month), or open your app each week and press **Restore** in Supabase if it has paused." Write it in `production.md` under Checks on the live app.
'''},
]


def changed_since_vendored(output: Path, receipt: Path):
    """Files in the vendored folders that no longer match the last receipt (edited, added or removed)."""
    if not receipt.exists():
        return ["no receipt: these skill folders were not put here by this script"]
    last = json.loads(receipt.read_text())
    changed = [file for file, digest in last["files"].items()
               if not (output / file).is_file() or hashlib.sha256((output / file).read_bytes()).hexdigest() != digest]
    for name in last["skills"]:
        for file in sorted((output / name).rglob("*")):
            relative = str(file.relative_to(output))
            if file.is_file() and file.name != ".DS_Store" and relative not in last["files"]:
                changed.append(relative)
    return changed


def check(destination: Path):
    """Read-only drift check for CI: the installed skills must match the manifest, byte for byte."""
    destination = destination.resolve()
    receipt = destination / ".claude" / "ship-skills-manifest.json"
    if not receipt.is_file():
        raise ValueError("No .claude/ship-skills-manifest.json: the vendored skills have no receipt.")
    manifest = json.loads(receipt.read_text())
    if manifest["skills"] != SKILLS:
        raise ValueError("The manifest's skill list differs from SKILLS in scripts/vendor-ship-skills.py.")
    drift = changed_since_vendored(destination / ".claude" / "skills", receipt)
    if drift:
        raise ValueError(f"{len(drift)} vendored skill file(s) differ from the manifest (edited, added or missing): "
                         + ", ".join(drift[:10]) + ". Skills are changed only by running this script against the plugin.")
    source = f"plugin {manifest['version']} at {manifest['sourceCommit']}"
    if edits := manifest.get("templateEdits"):
        source += f" with {len(edits)} template edit(s)"
    print(f"Vendored Ship skills match the manifest: {len(SKILLS)} skills / {len(manifest['files'])} files, "
          f"{source}.")


def apply_template_edits(stage: Path, files):
    """Apply TEMPLATE_EDITS to the staged copy; return what the manifest records about them."""
    records = []
    for number, edit in enumerate(TEMPLATE_EDITS, 1):
        label = f"Template edit {number} ({edit['why']})"
        matched = [file for file in files if any(fnmatch.fnmatchcase(file, pattern) for pattern in edit["files"])]
        if not matched:
            raise ValueError(f"{label}: no vendored file matches {', '.join(edit['files'])}.")
        for relative in matched:
            target = stage / relative
            text = target.read_bytes().decode("utf-8")
            found = text.count(edit["old"])
            if found != 1:
                raise ValueError(f"{label}: its old text is in {relative} {found} times, not once. "
                                 "The plugin changed: check this edit before vendoring.")
            target.write_bytes(text.replace(edit["old"], edit["new"]).encode("utf-8"))
        records.append({"why": edit["why"], "files": len(matched),
                        "old": hashlib.sha256(edit["old"].encode("utf-8")).hexdigest(),
                        "new": hashlib.sha256(edit["new"].encode("utf-8")).hexdigest()})
    return records


def vendor(source: Path, destination: Path, replace: bool = False):
    source = source.resolve()
    destination = destination.resolve()
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=source, text=True).strip()
    dirty = subprocess.check_output(["git", "status", "--porcelain", "--", ".claude-plugin/plugin.json", "skills"], cwd=source, text=True)
    if dirty:
        raise ValueError("Commit the reviewed plugin source first; refusing an unrecorded snapshot.")
    plugin = json.loads((source / ".claude-plugin/plugin.json").read_text())
    inventory = {}
    for name in SKILLS:
        folder = source / "skills" / name
        if not (folder / "SKILL.md").is_file():
            raise ValueError(f"Missing required Ship skill: {name}")
        for file in sorted(folder.rglob("*")):
            if file.is_symlink():
                raise ValueError(f"Refusing linked skill resource: {file.name}")
            if file.is_file() and file.name != ".DS_Store":
                relative = str(file.relative_to(source / "skills"))
                inventory[relative] = hashlib.sha256(file.read_bytes()).hexdigest()
    receipt = destination / ".claude" / "ship-skills-manifest.json"
    output = destination / ".claude" / "skills"
    with tempfile.TemporaryDirectory(prefix="ship-skills-") as staging:
        stage = Path(staging)
        for relative, digest in inventory.items():
            target = stage / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source / "skills" / relative, target)
            if hashlib.sha256(target.read_bytes()).hexdigest() != digest:
                raise ValueError("Copied resource failed read-back.")
        edits = apply_template_edits(stage, sorted(inventory))
        installed = {relative: hashlib.sha256((stage / relative).read_bytes()).hexdigest() for relative in inventory}
        manifest = {"plugin": plugin["name"], "version": plugin["version"],
                    "sourceCommit": commit, "skills": SKILLS, "files": installed}
        if edits:
            manifest["templateEdits"] = edits
        if any((output / name).exists() for name in SKILLS):
            if receipt.exists() and json.loads(receipt.read_text()) == manifest:
                if all((output / file).is_file() and hashlib.sha256((output / file).read_bytes()).hexdigest() == digest
                       for file, digest in installed.items()):
                    print("Ship skills already match the reviewed snapshot; no files changed.")
                    return
            if not replace:
                raise ValueError("Existing Ship skills differ. Run again with --replace to bring them up to date.")
            changed = changed_since_vendored(output, receipt)
            if changed:
                raise ValueError("These skill files were changed by hand since they were last brought in; "
                                 "nothing was replaced: " + ", ".join(changed[:10]))
            for name in set(SKILLS) | set(json.loads(receipt.read_text())["skills"]):
                shutil.rmtree(output / name, ignore_errors=True)
        output.mkdir(parents=True, exist_ok=True)
        for name in SKILLS:
            shutil.move(str(stage / name), str(output / name))
    receipt.write_text(json.dumps(manifest, indent=2) + "\n")
    for relative, digest in installed.items():
        if hashlib.sha256((output / relative).read_bytes()).hexdigest() != digest:
            raise ValueError("Installed resource failed read-back.")
    print(f"Vendored and read back {len(SKILLS)} Ship skills / {len(installed)} files from {plugin['version']} at {commit}"
          + (f", with {len(edits)} template edit(s)." if edits else "."))

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, nargs="?", help="Clean reviewed plugin checkout")
    parser.add_argument("--check", action="store_true",
                        help="Only check that the installed skills match the manifest (no plugin checkout needed)")
    parser.add_argument("--destination", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--replace", action="store_true",
                        help="Replace skills brought in earlier, if nobody has edited them since")
    args = parser.parse_args()
    try:
        if args.check:
            check(args.destination)
        elif args.source is None:
            parser.error("a plugin checkout is required unless --check is used")
        else:
            vendor(args.source, args.destination, args.replace)
    except ValueError as error:
        raise SystemExit(f"error: {error}")
