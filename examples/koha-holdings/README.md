# Three holdings, two catalogue records

A library has two copies of *The Lantern Atlas* and one copy of *Reeds & Rivers*. The two Atlas rows sit apart in the spreadsheet. Try this batch in a disposable Koha MARC21 training catalogue. It uses the practice library codes `MAIN` and `WEST` and the item type `BOOK`. Create those first if your training catalogue uses different codes. Start with none of the three practice barcodes in the catalogue.

## Count copies in Datasette Lite

[Open the three fictional holdings and run the branch comparison](https://lite.datasette.io/?url=https%3A%2F%2Fbulldo.gs%2Fdemos%2Fkoha-workshop%2Fholdings.db&ref=stable#/holdings?sql=SELECT+%27All+branches%27+AS+branch%2C+COUNT%28DISTINCT+title_id%29+AS+titles%2C+COUNT%28*%29+AS+copies+FROM+holdings+UNION+ALL+SELECT+home_branch%2C+COUNT%28DISTINCT+title_id%29%2C+COUNT%28*%29+FROM+holdings+GROUP+BY+home_branch). The first visit loads the browser version of Datasette. The **All branches** row shows two bibliographic title IDs and three physical copies. MAIN has one copy and WEST has two.

In the SQL editor, replace the query with the following and choose **Run SQL**.

```sql
SELECT barcode, home_branch FROM holdings
WHERE title_id = 'M-01' ORDER BY barcode;
```

The two copies of *The Lantern Atlas* are `0007` at MAIN and `0008` at WEST. Barcodes are stored as text in the [practice SQLite database](https://bulldo.gs/demos/koha-workshop/holdings.db). Compare them with the TSV before staging the records in Koha.

## Stage the example

1. Open **Cataloging → Stage MARC records for import**. Upload `holdings.xml`, select bibliographic records, MARCXML and UTF-8.
2. For this empty practice catalogue, leave the record matching rule unset, add incoming records and process embedded item data. The expected stage report is **two valid records, three items**. Staging leaves the live catalogue empty.
3. Open the staged batch and import it. Expect two new bibliographic records and three new items. Open the holdings for each title and compare every barcode and home branch with the table below.

| Title | Barcode | Home branch |
| --- | --- | --- |
| The Lantern Atlas | 0007 | MAIN |
| The Lantern Atlas | 0008 | WEST |
| Reeds & Rivers | 0231 | WEST |

Each title ID maps to one MARC record. Each physical copy gets its own 952 field, with its barcode in subfield p. A third valid record is the wrong answer for this exercise even if Koha accepts all three barcodes.

## Export the same file from Google Sheets

1. Open `holdings.tsv` in a plain-text editor. In a new blank Sheet, select **A1:D4**, choose **Format → Number → Plain text**, then paste the four tab-separated lines starting at **A1**. Check that the barcode cells still read **0007**, **0231** and **0008**. Formatting a previously coerced number as text cannot recover its original digits.
2. Copy **A1:D4**. Open `export.html` from the extracted kit in a browser, paste the table, and choose **Check the holdings**. Confirm two records and three copies, then choose **Download the MARCXML batch**. The page works offline. It also opens with the three practice rows already filled in.
3. To inspect the XML in the Sheet itself, choose **Extensions → Apps Script**. Paste `Code.gs` into the bound project, save, and reload the sheet. Enter `=WORKSHOP_MARC_XML(A1:D4)` in **F1**. This custom formula reads only the supplied four-column range. The classroom exercise can also start from the included XML without a Google account.

## Try a change

Change the last title ID from **M-01** to **M-03**. Its title and barcode stay the same. Export and stage this variation in a fresh training catalogue or after reverting the first practice batch. Koha now finds **three valid records and three items**. Importing it creates two separate catalogue records called *The Lantern Atlas*, each with one copy. Restore **M-01** and the two copies group together again.

The example handles a new practice collection with MARC21 item mappings. Updating holdings on bibliographic records already present in a real library requires that library's record matching rules. Check staff permissions, frameworks, branch and item type codes before adapting the exercise. The sample contains fictional titles and inventory only.

[Koha cataloguing manual](https://koha-community.org/manual/latest/en/html/cataloging.html) · [Koha's spreadsheet migration walkthrough](https://koha-community.org/manual/23.05/en/html/third_party_software.html)

Original materials by bulldo.gs. See LICENSE.txt.

## Return a camera bag with a same-name memory card

[Practice checking a camera kit back in](https://bulldo.gs/demos/koha-workshop/kit-return/). A standalone tripod can return while staff still have the camera bag at the desk. Try scanning `SD-B` for a bag that needs `SD-A`. Both items have the catalogue title “Memory card”. Read the two exact tags before confirming the native return.

The exercise includes a printable CSV desk card and a MARCXML training batch with four titles and six fictional barcodes. Use the included Koha bundle-membership query to verify which bag owns each card, then record the condition inspection separately.
