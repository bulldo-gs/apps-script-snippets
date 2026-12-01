"""Convert a native Zotero RDF export into a local workbook of child notes."""
import argparse
import re
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree as ET

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font
from openpyxl.utils import get_column_letter

NS = {
    "rdf": "http://www.w3.org/1999/02/22-rdf-syntax-ns#",
    "dc": "http://purl.org/dc/elements/1.1/",
    "dct": "http://purl.org/dc/terms/",
    "bib": "http://purl.org/net/biblio#",
    "z": "http://www.zotero.org/namespaces/export#",
}
RDF = "{" + NS["rdf"] + "}"


class ReadableNote(HTMLParser):
    """Read visible words and block boundaries without loading HTML resources."""
    blocks = {"p", "div", "li", "br", "tr", "blockquote", "pre", "hr",
              "h1", "h2", "h3", "h4", "h5", "h6"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.words = []
        self.hidden = 0

    def boundary(self):
        if self.words and self.words[-1] != "\n":
            self.words.append("\n")

    def handle_starttag(self, tag, attrs):
        if tag in {"script", "style", "template"}:
            self.hidden += 1
        if not self.hidden and tag in self.blocks:
            self.boundary()

    def handle_endtag(self, tag):
        if tag in {"script", "style", "template"} and self.hidden:
            self.hidden -= 1
        if not self.hidden and tag in self.blocks:
            self.boundary()
        if not self.hidden and tag in {"td", "th"}:
            self.words.append("\t")

    def handle_data(self, data):
        if not self.hidden:
            self.words.append(data)

    def text(self):
        return "\n".join(line.strip() for line in "".join(self.words).strip().splitlines())


def convert(source, destination):
    raw = source.read_bytes()
    if re.search(rb"<!\s*(?:DOCTYPE|ENTITY)\b", raw, re.I):
        raise ValueError("Use the Zotero RDF export without a DTD.")
    root = ET.fromstring(raw)
    if root.tag != RDF + "RDF":
        raise ValueError("Select Zotero RDF in the Zotero export dialog.")
    memos = {}
    for memo in root.findall("bib:Memo", NS):
        key = memo.get(RDF + "about")
        if not key or key in memos:
            raise ValueError("Memo identities are missing or repeated.")
        parser = ReadableNote()
        parser.feed(memo.findtext("rdf:value", "", NS))
        parser.close()
        memos[key] = parser.text()

    items = []
    for item in root:
        kind = item.findtext("z:itemType", "", NS)
        if not kind or kind in {"attachment", "note", "annotation"}:
            continue
        references = [link.get(RDF + "resource") for link in item.findall("dct:isReferencedBy", NS)]
        children = [(key, memos[key]) for key in references if key in memos]
        items.append((item.get(RDF + "about", ""), item.findtext("dc:title", "", NS), children))
    if not items:
        raise ValueError("No bibliographic items found. Export a collection containing parent items.")
    max_notes = max(len(children) for _, _, children in items)
    if 3 + 2 * max_notes > 16384 or len(items) >= 1048576:
        raise ValueError("The collection exceeds XLSX limits. Export a smaller collection.")

    book = Workbook()
    sheet = book.active
    sheet.title = "Reading notes"
    header = ["Source ID", "Title", "Child notes"]
    for index in range(1, max_notes + 1):
        header.extend([f"Note {index} ID", f"Note {index} text"])
    sheet.append(header)
    for row, (source_id, title, children) in enumerate(items, 2):
        values = [source_id, title, len(children)]
        for key, body in children:
            values.extend([key, body])
        for col, value in enumerate(values, 1):
            if isinstance(value, str) and len(value.encode("utf-16-le")) // 2 > 32767:
                raise ValueError(f"Item {source_id}: a cell exceeds the XLSX text limit. Keep its RDF.")
            cell = sheet.cell(row, col, value)
            if isinstance(value, str):
                cell.data_type = "s"
                cell.number_format = "@"
                cell.alignment = Alignment(wrap_text=True, vertical="top")
    sheet.freeze_panes = "C2"
    sheet.auto_filter.ref = sheet.dimensions
    for column in range(1, len(header) + 1):
        sheet.cell(1, column).font = Font(bold=True, color="1F493C")
        width = 38 if column == 2 else 52 if column >= 5 and column % 2 else 18
        sheet.column_dimensions[get_column_letter(column)].width = width
    book.save(destination)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("export", type=Path)
    parser.add_argument("workbook", type=Path)
    args = parser.parse_args()
    if args.workbook.suffix.lower() != ".xlsx":
        parser.error("Use an .xlsx output filename.")
    if args.workbook.exists():
        parser.error("Choose a new output file.")
    convert(args.export, args.workbook)
