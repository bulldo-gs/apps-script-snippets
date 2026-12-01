"""Convert a UTF-8 export of the approved English/Spanish worksheet into TMX."""
import argparse
import csv
from pathlib import Path
from xml.etree import ElementTree as ET


def build_memory(source):
    root = ET.Element("tmx", version="1.4")
    ET.SubElement(root, "header", creationtool="bulldo.gs workshop",
                  creationtoolversion="1", segtype="sentence",
                  adminlang="en", srclang="en", datatype="plaintext", **{"o-tmf": "OmegaT"})
    body = ET.SubElement(root, "body")
    seen = {}
    with source.open(encoding="utf-8-sig", newline="") as handle:
        reader = csv.reader(handle)
        if next(reader, None) != ["English", "Español"]:
            raise ValueError("Keep the header English,Español in the exported sheet.")
        for line, row in enumerate(reader, 2):
            if not any(value.strip() for value in row):
                continue
            if len(row) != 2 or not all(value.strip() for value in row):
                raise ValueError(f"Row {line} needs one complete sentence in each language.")
            english, spanish = (value.strip() for value in row)
            if english in seen:
                if seen[english] != spanish:
                    raise ValueError(f"Row {line} conflicts with an earlier translation.")
                continue
            seen[english] = spanish
            unit = ET.SubElement(body, "tu")
            for lang, text in (("en", english), ("es", spanish)):
                variant = ET.SubElement(unit, "tuv", {"{http://www.w3.org/XML/1998/namespace}lang": lang})
                ET.SubElement(variant, "seg").text = text
    if not seen:
        raise ValueError("Add an approved bilingual sentence pair before exporting.")
    ET.indent(root)
    return ET.tostring(root, encoding="utf-8", xml_declaration=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", type=Path)
    parser.add_argument("tmx", type=Path)
    args = parser.parse_args()
    if args.csv.resolve() == args.tmx.resolve():
        parser.error("Choose a separate TMX output file.")
    try:
        memory = build_memory(args.csv)
    except (ValueError, OSError) as exc:
        parser.exit(1, f"{exc}\n")
    args.tmx.write_bytes(memory)
