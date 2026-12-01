# Bring Zotero child notes into a spreadsheet

A faculty researcher can compare the notes attached to each work across a row. A note has two columns: its identifier in this RDF export and its readable text. The source item has its own identifier. The column numbers follow the order of links in the export, so use the ID when comparing notes within this file.

## Try the fictional collection

1. Unzip the files. Open `reading-notes.xlsx` in a desktop spreadsheet or import it into Google Sheets with **File → Import → Upload**.
2. Find **Harbor field ledger**. It has two child notes. One starts with the literal text `=1+1` and cites “Quill, 2024, p. 8”. The other includes a quoted phrase, an ampersand and a second paragraph.
3. Find **Tide station inventory**. It has zero child notes and its note cells are empty.

## Convert a collection on your computer

1. In Zotero desktop, right-click a collection, choose **Export Collection**, select **Zotero RDF**, and enable **Export Notes**. Leave **Export Files** off. Keep the RDF as your source. Zotero's CSV can put the HTML of multiple notes together in one field.
2. Install Python 3, then create a virtual environment. On macOS/Linux use `python3 -m venv .venv` followed by `source .venv/bin/activate`. On Windows use `py -m venv .venv` followed by `.venv\Scripts\activate.bat` in Command Prompt. Run `python -m pip install openpyxl` in that environment.
3. Run `python notes_to_sheet.py coastal-archive.rdf my-reading-notes.xlsx` to recreate the example. Substitute your exported file and a new output filename for your collection. The converter processes the file locally. Importing your own workbook into Google Sheets uploads its contents to the account you select.

The workbook contains bibliographic items with their direct child notes, preserves visible citation wording and writes note text as literal strings. The export-specific IDs may change in a different library. Standalone notes, attachment annotations, images, rich formatting and editable citation metadata stay in the RDF. A note exceeding the spreadsheet cell limit stops conversion and reports its item ID.

Desktop rehearsal used Zotero 10.0.8. The two bibliographic records and their notes are fictional. Practice material by bulldo.gs, CC BY 4.0. The Python converter is MIT-licensed.

[Open the librarian’s practice and download all four files together](https://bulldo.gs/jobs/document-review/?via=zotero_source#zotero-note-columns).
