"""Prepare up to six local cassette inserts with one SQLite print ledger."""

import argparse
import csv
import io
import json
import os
import re
import sqlite3
from pathlib import Path
from xml.etree import ElementTree as ET

TABLE = "{urn:oasis:names:tc:opendocument:xmlns:table:1.0}"
TEXT = "{urn:oasis:names:tc:opendocument:xmlns:text:1.0}"
TOKENS = {"{{COPY}}": "copy_id", "{{CODE}}": "code", "{{RELEASE}}": "release"}


def require(value, message):
    if not value:
        raise ValueError(message)


def identifier(value):
    require(
        isinstance(value, str) and re.fullmatch(r"[A-Za-z0-9_-]{1,64}", value),
        "Invalid copy or job ID.",
    )
    return value


def initialize(database, stock):
    with stock.open(encoding="utf-8-sig", newline="") as source:
        rows = list(csv.DictReader(source))
    require(rows, "Stock is empty.")
    for row in rows:
        identifier(row["copy_id"])
        require(
            row["state"] in {"new", "shipped", "redeemed", "unaccounted"},
            "Unsupported starting state.",
        )
        for key in ("release", "code"):
            v = row.get(key)
            require(
                isinstance(v, str)
                and v.strip() == v
                and 0 < len(v) <= 90
                and all(c.isprintable() for c in v),
                "Invalid stock cell.",
            )
    require(
        len({r["copy_id"] for r in rows})
        == len(rows)
        == len({r["code"].casefold() for r in rows}),
        "Duplicate copy ID or code.",
    )
    with database.open("xb"):
        pass
    try:
        with sqlite3.connect(database) as db:
            db.executescript("""
                CREATE TABLE stock (copy_id TEXT PRIMARY KEY, release TEXT, code TEXT UNIQUE, state TEXT, last_job TEXT);
                CREATE TABLE jobs (id TEXT PRIMARY KEY, kind TEXT, document TEXT, refs TEXT);
                CREATE TABLE history (entry INTEGER PRIMARY KEY, at TEXT DEFAULT CURRENT_TIMESTAMP, copy_id TEXT, action TEXT, job_id TEXT);
            """)
            db.executemany(
                "INSERT INTO stock VALUES (:copy_id,:release,:code,:state,NULL)", rows
            )
            db.executemany(
                "INSERT INTO history(copy_id,action) VALUES (:copy_id,:state)", rows
            )
    except Exception:
        database.unlink()
        raise


TOKEN_PATTERN = re.compile("|".join(re.escape(token) for token in TOKENS))


def compose(master, copies):
    xml = master.read_bytes()
    for _, pair in ET.iterparse(io.BytesIO(xml), events=("start-ns",)):
        prefix, uri = pair
        if not re.fullmatch(r"ns\d+", prefix):
            ET.register_namespace(prefix, uri)
    doc = ET.fromstring(xml)
    table = next(
        (t for t in doc.iter(TABLE + "table") if t.get(TABLE + "name") == "Inserts"),
        None,
    )
    require(table is not None, "Keep the Inserts table in the Writer template.")
    cells = list(table.iter(TABLE + "table-cell"))
    require(len(cells) == 6, "Keep six table cells in the template.")
    for pos, cell in enumerate(cells):
        present = set()
        for node in cell.iter():
            for prop in ("text", "tail"):
                content = getattr(node, prop)
                if not content:
                    continue

                def fill(match):
                    token = match.group()
                    present.add(token)
                    return copies[pos][TOKENS[token]] if pos < len(copies) else ""

                setattr(node, prop, TOKEN_PATTERN.sub(fill, content))
        require(
            present == set(TOKENS),
            "Each card needs its unbroken COPY, RELEASE and CODE placeholders.",
        )
        if pos >= len(copies):
            for child in list(cell):
                cell.remove(child)
            ET.SubElement(cell, TEXT + "p")
    return ET.tostring(doc, encoding="unicode", xml_declaration=True)


def prepare(db, kind, job, ids, master):
    identifier(job)
    require(
        1 <= len(ids) <= 6 and len(ids) == len(set(ids)),
        "Choose one to six distinct copy IDs.",
    )
    expected = "new" if kind == "first" else "destroyed_unissued"
    require(
        not db.execute("SELECT 1 FROM jobs WHERE id=?", (job,)).fetchone(),
        "Job ID already exists. Export its saved document if needed.",
    )
    copies = []
    for ref in ids:
        row = db.execute(
            "SELECT * FROM stock WHERE copy_id=?", (identifier(ref),)
        ).fetchone()
        require(
            row is not None and row["state"] == expected,
            f"Hold {ref}: expected {expected}.",
        )
        copies.append(row)
    document = compose(master, copies)
    db.execute(
        "INSERT INTO jobs VALUES (?,?,?,?)", (job, kind, document, json.dumps(ids))
    )
    for ref in ids:
        db.execute(
            "UPDATE stock SET state='printed', last_job=? WHERE copy_id=?", (job, ref)
        )
        db.execute(
            "INSERT INTO history(copy_id,action,job_id) VALUES (?,?,?)",
            (ref, "prepared_" + kind, job),
        )


def mark(db, ref, job, action):
    row = db.execute(
        "SELECT state,last_job FROM stock WHERE copy_id=?", (identifier(ref),)
    ).fetchone()
    require(
        row and row["state"] == "printed" and row["last_job"] == identifier(job),
        "Hold: this is not the current printed copy and job.",
    )
    db.execute("UPDATE stock SET state=? WHERE copy_id=?", (action, ref))
    db.execute(
        "INSERT INTO history(copy_id,action,job_id) VALUES (?,?,?)", (ref, action, job)
    )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("ledger", type=Path)
    cmd = p.add_subparsers(dest="action", required=True)
    seed = cmd.add_parser("init")
    seed.add_argument("stock", type=Path)
    run = cmd.add_parser("prepare")
    run.add_argument("kind", choices=["first", "replacement"])
    run.add_argument("job")
    run.add_argument("master", type=Path)
    run.add_argument("refs", nargs="+")
    event = cmd.add_parser("mark")
    event.add_argument("job")
    event.add_argument("ref")
    event.add_argument(
        "state", choices=["shipped", "unaccounted", "destroyed_unissued"]
    )
    export = cmd.add_parser("export")
    export.add_argument("job")
    export.add_argument("new_document", type=Path)
    audit = cmd.add_parser("history")
    audit.add_argument("new_csv", type=Path)
    a = p.parse_args()
    os.umask(0o077)
    if a.action == "init":
        initialize(a.ledger, a.stock)
        return
    require(a.ledger.is_file(), "Select the existing print ledger.")
    with sqlite3.connect(a.ledger.resolve().as_uri() + "?mode=rw", uri=True) as db:
        db.row_factory = sqlite3.Row
        if a.action in {"prepare", "mark"}:
            db.execute("BEGIN IMMEDIATE")
            if a.action == "prepare":
                prepare(db, a.kind, a.job, a.refs, a.master)
            else:
                mark(db, a.ref, a.job, a.state)
        elif a.action == "export":
            row = db.execute(
                "SELECT document FROM jobs WHERE id=?", (identifier(a.job),)
            ).fetchone()
            require(row, "Unknown job.")
            with a.new_document.open("x", encoding="utf-8") as f:
                f.write(row["document"])
        else:
            with a.new_csv.open("x", newline="", encoding="utf-8") as f:
                writer = csv.writer(f)
                writer.writerow(["entry", "utc", "copy_id", "action", "job_id"])
                writer.writerows(
                    db.execute(
                        "SELECT entry,at,copy_id,action,job_id FROM history ORDER BY entry"
                    )
                )


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, ET.ParseError, sqlite3.Error, OSError) as error:
        raise SystemExit(str(error))
