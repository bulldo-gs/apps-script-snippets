"""Read cell E2 from a Google Sheets CSV download and write its JSON request."""
import csv
import json
import sys
from pathlib import Path

if len(sys.argv) != 3:
    raise SystemExit("Usage: python3 extract-request.py sheet.csv request.json")

with Path(sys.argv[1]).open(encoding="utf-8-sig", newline="") as exported:
    reader = csv.reader(exported)
    header = next(reader, [])
    row = next(reader, [])

if header[:5] != ["SKU", "Item", "Stock", "Active", "Request"] or len(row) < 5:
    raise SystemExit("Expected the catalog headers in A1:E1 and a request in E2.")

value = json.loads(row[4])
if not isinstance(value, dict) or not isinstance(value.get("writes"), list):
    raise SystemExit("E2 must contain the computed FIRESTORE_CATALOG result.")

Path(sys.argv[2]).write_text(row[4] + "\n", encoding="utf-8")
