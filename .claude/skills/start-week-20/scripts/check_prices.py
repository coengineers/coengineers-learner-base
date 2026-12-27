"""Compare observed prices by option with exact excerpts from the founder's vault."""
import argparse
import json
from pathlib import Path
import re
import sys


def quotes_price(quote, price):
    return re.search(r"(?<![\w.,])" + re.escape(price) + r"(?!\w|[.,]\d)", quote)


def check(vault, catalogue, observations, surfaces):
    if not catalogue or not surfaces:
        raise ValueError("Supply the priced options and the surfaces to check.")
    expected = {}
    for option, row in catalogue.items():
        path = (vault / row["file"]).resolve()
        if not path.is_relative_to(vault.resolve()):
            raise ValueError("The price source must be in the vault.")
        quote, price = row["quote"], row["price"]
        # A sentence listing two amounts cannot establish which belongs to this option.
        ambiguous = any(other["price"] != price and quotes_price(quote, other["price"])
                        for other in catalogue.values())
        if not (option and price and any(c.isdigit() for c in price) and option in quote
                and quotes_price(quote, price) and not ambiguous and quote in path.read_text(encoding="utf-8")):
            raise ValueError(f"{option}: the option and price need an exact vault excerpt.")
        expected[option] = price
    seen = set()
    for row in observations:
        option, surface, observed = row["option"], row["surface"], row["price"]
        if option not in expected or observed != expected[option]:
            raise ValueError(f"{surface}: {option} has a different or untraced price.")
        seen.add((option, surface))
    for surface in surfaces:
        for option in expected:
            if (option, surface) not in seen:
                raise ValueError(f"{surface}: no observation for {option}.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("vault", type=Path)
    parser.add_argument("catalogue", type=Path)
    parser.add_argument("observations", type=Path)
    parser.add_argument("--surface", action="append", required=True)
    args = parser.parse_args()
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8")
    try:
        check(args.vault, json.loads(args.catalogue.read_text(encoding="utf-8")),
              json.loads(args.observations.read_text(encoding="utf-8")), args.surface)
    except (ValueError, KeyError, TypeError, OSError) as exc:
        parser.exit(1, f"Price check failed: {exc}\n")
    print("Every observed option price matches its vault excerpt.")


if __name__ == "__main__":
    main()
