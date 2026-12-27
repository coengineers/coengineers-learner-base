#!/usr/bin/env python3
"""Draw a founder's scene locally, or embed a photo they supplied."""

import argparse
import base64
import html
import json
import re
import sys
from pathlib import Path


PAINT = {
    "none": "none",
    "paper": "var(--paper)",
    "card": "var(--card)",
    "surface": "var(--surface)",
    "accent": "var(--accent)",
    "ink": "var(--ink)",
}
PATH_DATA = re.compile(r"[Mm][MmLlHhVvCcSsQqTtAaZz0-9.,+\s-]*", re.ASCII)
HERO = re.compile(r'(<section class="hero">)(.*?)(</section>)', re.DOTALL)
HERO_PICTURE = re.compile(r'<figure class="picture(?: [^"]*)?"[^>]*>.*?</figure>', re.DOTALL)


def drawing(scene):
    """Render the supplied paths with a light second stroke and brand colours."""
    width, height = (scene[key] for key in ("width", "height"))
    if any(type(size) is not int or not 1 <= size <= 1600 for size in (width, height)):
        raise ValueError("Give the drawing a width and height from 1 to 1600.")
    description = scene["description"].strip()
    paths = scene["paths"]
    if not description or not paths:
        raise ValueError("Give the scene a description and at least one path.")
    marks = []
    for index, shape in enumerate(paths):
        outline = shape["d"]
        if not PATH_DATA.fullmatch(outline) or len(outline) > 4000:
            raise ValueError("Use SVG path commands and coordinates for each outline.")
        fill = PAINT[shape.get("fill", "none")]
        offset = ("1 -1", "-1 1")[index % 2]
        marks.append(
            f'<path d="{outline}" fill="{fill}"/>'
            f'<path d="{outline}" fill="none" transform="translate({offset})" opacity=".22"/>'
        )
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'role="img" aria-label="{html.escape(description)}">'
        f'<rect width="{width}" height="{height}" fill="var(--surface)"/>'
        '<g stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'
        f'{"".join(marks)}</g></svg>'
    )


def photo_markup(path, alt):
    if not alt.strip():
        raise ValueError("Give the supplied photo a description.")
    data = path.read_bytes()
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        kind = "png"
    elif data.startswith(b"\xff\xd8\xff"):
        kind = "jpeg"
    elif data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        kind = "webp"
    else:
        raise ValueError("The supplied photo must be JPEG, PNG or WebP.")
    encoded = base64.b64encode(data).decode("ascii")
    return f'<img src="data:image/{kind};base64,{encoded}" alt="{html.escape(alt.strip())}">'


def screenshots_page(page, art):
    """Replace the workbench hero while keeping screenshot and hosting evidence."""
    hero = HERO.search(page)
    if hero is None:
        raise ValueError("The screenshots page has no hero to update.")
    current = HERO_PICTURE.search(hero[2])
    if current is None:
        raise ValueError("The screenshots page has no hero picture to update.")
    visual = f'<figure class="picture founder-art">{art}</figure>'
    body = hero[2][:current.start()] + visual + hero[2][current.end():]
    # The first capture already appears in the journey. The hosting diagram
    # is separate evidence and stays visible below the hero.
    hosting = f"<section>{current[0]}</section>" if 'class="picture environments"' in current[0] else ""
    return page[:hero.start()] + hero[1] + body + hero[3] + hosting + page[hero.end():]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("scene", type=Path, help="Local scene JSON")
    parser.add_argument("--photo", type=Path, help="Optional founder-supplied photo")
    parser.add_argument("--photo-alt", default="", help="Description of the supplied photo")
    parser.add_argument("--screenshots-page", type=Path, help="Update the screenshots page in place")
    args = parser.parse_args()
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8")
    art = None
    if args.photo:
        try:
            art = photo_markup(args.photo, args.photo_alt)
        except (OSError, ValueError):
            print("Could not embed the supplied photo. Using the drawing.", file=sys.stderr)
    try:
        if art is None:
            art = drawing(json.loads(args.scene.read_text(encoding="utf-8")))
        if args.screenshots_page:
            page = args.screenshots_page.read_text(encoding="utf-8")
            # Bytes, so Windows keeps the line endings Git stores.
            args.screenshots_page.write_bytes(screenshots_page(page, art).encode("utf-8"))
        else:
            print(art)
    except (OSError, ValueError, TypeError, KeyError, AttributeError) as error:
        parser.exit(1, f"Could not make the picture. {error}\n")


if __name__ == "__main__":
    main()
