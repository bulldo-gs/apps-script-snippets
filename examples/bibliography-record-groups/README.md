# Did two publications disappear from the spreadsheet?

A librarian receives a bibliography from a research partner. The sheet has six publications. OpenRefine initially shows four records. Two of the publications have no named author. Before asking the partner for replacement data, check what OpenRefine grouped together.

1. Download [bibliography.csv](bibliography.csv). To edit it in Google Sheets, import it into a blank sheet and download the current sheet as CSV. Keep the two blank author cells.
2. In OpenRefine, create a project from the CSV with one header line. Leave **Author** first. In **Show as**, switch between **rows** and **records**. In OpenRefine 3.10.1 the six rows form four records. The blank-author publications are still visible within the preceding records.
3. Open the menu for **Title** and choose **Edit column → Move column to beginning**. Switch to **records**. The count is now six. Every title in this exercise has a nonblank value. Keep blank authors blank.
4. Choose **Export → Comma-separated value** and save as `full-export.csv`. Compare it with the librarian’s independent [expected title list](titles.csv). The quoted comma in “Two Harbours, One Dock” belongs to one title.

With [compare.py](compare.py) and both CSVs in one folder, run the following with Python 3.10 or newer.

```sh
python3 compare.py titles.csv full-export.csv
```

The expected result is `Expected 6 titles. Found 6.` The checker reads local files and matches exact title text and occurrence counts. It accepts a changed column order. For a real collection where multiple editions share a title, use stable publication or accession identifiers for the final reconciliation.

## Try a real omission

Repeat with [incomplete.csv](incomplete.csv). In Author-first order this also shows **four records**, but there are only **five rows**. Moving Title first brings the record count to five. Export that CSV as `incomplete-export.csv` and run:

```sh
python3 compare.py titles.csv incomplete-export.csv
```

The checker reports `Missing 1: Signal Hut Register` and exits with status 1. The title list is independent of both imports. Rebuilding it from an incomplete delivery would hide the missing publication.

A [researcher’s OpenRefine thread](https://forum.openrefine.org/t/row-inconsistency-in-openrefine-from-excel-csv-tsv-for-a-file/2513) documents this distinction in a published dataset. All six records here are original fictional publications. The files and handout are available under the [repository’s MIT license](../../LICENSE). For storing publications with joint or corporate authors, try the [Zotero catalog exercise](https://bulldo.gs/jobs/document-review/?utm_source=github&utm_medium=referral&utm_campaign=openrefine_bibliography#local-history-catalog).
