"""Build one EN-to-ES OmegaT supplier exercise from an agency's UTF-8 CSV."""
import argparse
import csv
import os
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

PROJECT = """<?xml version="1.0" encoding="UTF-8"?>
<omegat><project version="1.0">
<source_dir>__DEFAULT__</source_dir><target_dir>__DEFAULT__</target_dir>
<tm_dir>__DEFAULT__</tm_dir><glossary_dir>__DEFAULT__</glossary_dir>
<dictionary_dir>__DEFAULT__</dictionary_dir><source_lang>EN</source_lang>
<target_lang>ES</target_lang><sentence_seg>true</sentence_seg>
<support_default_translations>true</support_default_translations>
</project></omegat>
"""
SOURCE = "Check the badge.\nOpen the tray.\n"


def read_terms(register, client):
    terms = {}
    with register.open(encoding="utf-8-sig", newline="") as source:
        reader = csv.DictReader(source)
        if reader.fieldnames != ["client", "source", "target", "note"]:
            raise ValueError("Expected the columns client,source,target,note in that order.")
        for row in reader:
            if row["client"] != client:
                continue
            values = [row.get(key) for key in ("source", "target", "note")]
            if None in row or None in values or any(re.search(r"[\r\n\t]", v) for v in values):
                raise ValueError("Selected rows must contain four single-line fields without tabs.")
            term, translation, note = (v.strip() for v in values)
            if not term or not translation or term.casefold() in terms:
                raise ValueError("Each selected source term needs exactly one approved translation.")
            terms[term.casefold()] = (term, translation, note)
    if not terms:
        raise ValueError("No approved rows for the selected client.")
    return "\n".join("\t".join(row) for row in terms.values()) + "\n"


def build(register, client, output):
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", client):
        raise ValueError("Use the exact lowercase client ID with letters, digits and hyphens.")
    glossary = read_terms(register, client)
    files = {"omegat.project": PROJECT, "source/desk.txt": SOURCE,
             "glossary/approved.txt": glossary}
    for folder in ("target", "tm", "dictionary", "omegat"):
        files[folder + "/"] = ""
    with TemporaryDirectory(dir=output.parent) as staging:
        candidate = Path(staging) / "project.zip"
        with ZipFile(candidate, "w") as bundle:
            for name, contents in files.items():
                member = ZipInfo(f"{client}/{name}", date_time=(2026, 1, 1, 0, 0, 0))
                member.external_attr = (0o40755 if name.endswith("/") else 0o100644) << 16
                bundle.writestr(member, contents.encode("utf-8"), compress_type=ZIP_DEFLATED)
        os.link(candidate, output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("register", type=Path)
    parser.add_argument("client")
    parser.add_argument("output", type=Path, help="New ZIP filename")
    args = parser.parse_args()
    try:
        build(args.register, args.client, args.output)
    except (ValueError, OSError) as error:
        parser.exit(1, f"{error}\n")
