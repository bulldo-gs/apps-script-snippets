# Attach two images to one Omeka S item from Google Sheets

Three spreadsheet rows describe two practice records. The first and last rows belong to the same record, `007`. Can you keep both images on that item in their original order, preserve its leading zeros and retain the comma in its title?

## Prepare the items in Google Sheets

1. Download [source.csv](source.csv) and import it into a new Google Sheet. In **File → Import**, turn off **Convert text to numbers, dates, and formulas**. Name the tab **Source**. The first and last IDs should both read `007`. For manual entry, set column A to **Format → Number → Plain text** before typing.
2. In **Extensions → Apps Script**, paste [omeka-media.gs](omeka-media.gs) into the bound project and save it.
3. Add a blank tab called **Items**. In A1 enter `=OMEKAMEDIA(Source!A2:C4)`. The result has a header and two item rows. Each item's first appearance determines its position. The attachment URLs within an item follow their original row order.
4. With **Items** active, choose **File → Download → Comma-separated values (.csv, current sheet)**. Open the download in a text editor and identify the title with a comma and the cell with two URLs. You can also start with [the CSV exported from the practice Sheet](items-ready.csv).

The function reads the selected cells locally within Apps Script. It reports conflicting titles and repeated URLs for an item, and marks the selected row that needs attention. You can replace the practice URLs with accessible HTTPS file links your collection has permission to import. Give every file its own source row and keep the item identifier as text.

## Rehearse in Omeka S

Use a fresh practice collection with the CSV Import module and a Global Administrator or Supervisor account. Choose **Items** and **Create**. Map `dcterms:identifier` and `dcterms:title` to their Dublin Core properties. Map **Media URLs** to **Media source → URL**, enable the multivalue option on that column and set its separator to `|`. Keep the CSV column delimiter set to a comma. Run the Create action once per empty practice set.

Open item `007` and compare the number and order of its files with the source rows. Then open `A-12` and check the title and its single image. If individual files require separate rights, dates or captions, use a separate media-level import with an item reference for each file.

[Instructor answer key](answer-key.md) · [Omeka S CSV Import manual](https://omeka.org/s/docs/user-manual/modules/csvimport/)

## Check the reading order of three ledger leaves

A file browser sorts the fictional ledger scans as leaf 1, leaf 10, leaf 2. Open both sequences in Mirador and read the closing balance on the last leaf. The same three archive IDs give a different final page when the instructor changes their numeric order in Sheets. The [ledger reading-order exercise](https://bulldo.gs/demos/iiif-ledger/?utm_source=github&utm_medium=referral&utm_campaign=omeka-reading-order) includes the reusable manifests, original scans and a workbook that catches duplicate positions.

## Prepare private research photos in Tropy

If your records start in a local photo collection, the [Tropy photo-log import](../tropy-photo-import/) walks through two archive cards. The printable references let you check which photo is attached and identify what a second CSV import added.

## Reuse

The original script, lesson and CSV text use this repository’s [MIT license](../../LICENSE). The CSV points to three bulldo.gs brand practice images that stand in for collection scans. They are available for this classroom import. The image files and brand marks have separate rights. Substitute your own permitted files when adapting the exercise to a collection.
