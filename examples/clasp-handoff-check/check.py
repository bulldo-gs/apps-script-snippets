#!/usr/bin/env python3
"""Check a client's local clasp file preview against an explicit inventory."""
import argparse
import json
from pathlib import Path, PureWindowsPath
import subprocess
import sys


def read_paths(values, *, allow_empty=False):
    if not isinstance(values, list) or (not values and not allow_empty):
        raise ValueError("expected a nonempty JSON array of relative file paths")
    paths = set()
    for value in values:
        if not isinstance(value, str) or not value.strip():
            raise ValueError("every path must be a nonempty string")
        name = value.replace("\\", "/")
        if PureWindowsPath(name).drive or any(part in {"", ".", ".."} for part in name.split("/")):
            raise ValueError(f"expected a project-relative path: {name}")
        if name in paths:
            raise ValueError(f"duplicate file path: {name}")
        paths.add(name)
    return paths


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", type=Path, help="directory containing .clasp.json")
    parser.add_argument("inventory", type=Path, help="reviewed JSON file, relative to the Git root")
    args = parser.parse_args()
    try:
        expected = read_paths(json.loads(args.inventory.read_text(encoding="utf-8")))
        if not (args.project / ".clasp.json").is_file():
            raise ValueError(f"missing .clasp.json in {args.project}")
        result = subprocess.run(
            ["clasp", "show-file-status", "--json"], cwd=args.project,
            capture_output=True, text=True, check=False
        )
        if result.returncode:
            raise ValueError("clasp could not preview this project; run clasp show-file-status --json locally")
        preview = json.loads(result.stdout)
        if not isinstance(preview, dict) or "filesToPush" not in preview:
            raise ValueError("clasp preview has no filesToPush; check the installed CLI version")
        selected = read_paths(preview["filesToPush"], allow_empty=True)
    except (OSError, ValueError) as error:
        print(f"Cannot verify handoff: {error}", file=sys.stderr)
        return 2

    for path in sorted(expected - selected):
        print(f"Missing from clasp preview: {path}")
    for path in sorted(selected - expected):
        print(f"Outside reviewed handoff: {path}")
    if expected != selected:
        return 1
    print(f"Verified {len(expected)} clasp files for {args.project}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
