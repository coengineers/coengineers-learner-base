#!/usr/bin/env python3
"""Fingerprint an actual attachment without decoding or normalising its bytes.

Compare git_blob_sha1 with GitHub's stored file SHA, not a rendered/decoded tool
preview. No network access, writes, credentials or source contents are needed.
"""

import argparse
import hashlib
import json
from pathlib import Path


def fingerprint(content):
    header = b"blob " + str(len(content)).encode("ascii") + b"\0"
    return {
        "bytes": len(content),
        "sha256": hashlib.sha256(content).hexdigest(),
        "git_blob_sha1": hashlib.sha1(header + content).hexdigest(),
        "crlf": content.count(b"\r\n"),
        "final_newline": content.endswith(b"\n"),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("attachment", type=Path)
    parser.add_argument("--github-blob", help="Actual stored 40-character GitHub file SHA")
    args = parser.parse_args()
    if args.github_blob and (len(args.github_blob) != 40 or any(c not in "0123456789abcdef" for c in args.github_blob)):
        parser.error("GitHub file SHA must be 40 lowercase hexadecimal characters")
    result = {"file": args.attachment.name, **fingerprint(args.attachment.read_bytes())}
    if args.github_blob:
        result["matches_github"] = result["git_blob_sha1"] == args.github_blob
    print(json.dumps(result, indent=2))
    return 1 if result.get("matches_github") is False else 0


if __name__ == "__main__":
    raise SystemExit(main())
