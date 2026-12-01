"""Compare two UTF-8 bibliography CSV files by title, preserving repeated titles."""
import argparse
import csv
from collections import Counter


def titles(path):
    with open(path, encoding="utf-8-sig", newline="") as file:
        rows = csv.DictReader(file)
        if not rows.fieldnames or "Title" not in rows.fieldnames:
            raise ValueError(f"{path}: expected a Title column")
        counts = Counter()
        for row in rows:
            if not row["Title"] or None in row:
                raise ValueError(f"{path}: check title and field count at line {rows.line_num}")
            counts[row["Title"]] += 1
        return counts


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("reference")
    parser.add_argument("export")
    args = parser.parse_args()
    try:
        reference = titles(args.reference)
        exported = titles(args.export)
    except (OSError, UnicodeError, ValueError, csv.Error) as exc:
        parser.exit(2, f"{exc}\n")
    print(f"Expected {reference.total()} titles. Found {exported.total()}.")
    for label, diff in [("Missing", reference - exported), ("Extra", exported - reference)]:
        for title, count in sorted(diff.items()):
            print(f"{label} {count}: {title}")
    raise SystemExit(reference != exported)
