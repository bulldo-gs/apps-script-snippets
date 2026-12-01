# Match a research photo to its archive reference in Tropy

The map case belongs at reference `007` in box `04`. The card titled `Desk marked "B"` belongs at `014` in box `11`. Both are original fictional teaching records.

[Download the native Tropy template](https://bulldo.gs/demos/tropy-photo-import/archive-card.ttp) or [open the photo-log workshop and download the spreadsheet, photo files and matching CSV](https://bulldo.gs/demos/tropy-photo-import/?utm_source=github&utm_medium=referral&utm_campaign=tropy-photo-import).

1. In an empty Tropy project, use **Preferences → Templates → Import** to open the `.ttp` file. Enable the official CSV plugin and select **Ferry Point archive card** as its item template. Close Preferences.
2. Unzip the full practice packet. Keep the CSV next to the `photos` folder and choose **File → Import → your CSV plugin**. Open each photo and read its printed reference beside the item metadata.
3. In the disposable practice project, repeat the import. Tropy 1.17.3 with CSV 3.2.0 created four items. The two new records carried the same archive references and photos as the previous two. For a working collection, import only new rows and edit existing metadata in the existing items.

The first three CSV columns are item property URLs. The following photo-path column points to a file relative to the CSV. To use a different template, export an item from Tropy using your plugin settings and compare its CSV headings. The included workbook keeps archive references and boxes as text and exports the comma and quotation marks inside the titles correctly.

The [template source](archive-card.ttp), spreadsheet and fictional cards are covered by the [MIT license](../../LICENSE). [Official Tropy CSV plugin](https://github.com/tropy/tropy-plugin-csv) · [An archival researcher's question about a spreadsheet import](https://forums.tropy.org/t/import-metadata-from-csv/2784)

## Catalog the publications beside the photographs

A photo log and a bibliography record different things. The [local-history Zotero exercise](https://bulldo.gs/jobs/document-review/?utm_source=github&utm_medium=referral&utm_campaign=tropy_zotero_catalog#local-history-catalog) starts with a catalog spreadsheet and two fictional pamphlets without DOIs or ISBNs. Import the supplied CSL JSON into an empty practice library. Check that Mira Vale appears before Ada Vale on the joint pamphlet and that East Landing Record Circle occupies one author field on the other. Importing the same file twice produced four books in Zotero 10.0.8. The editable CSV, local converter and pamphlet text are included under CC0.

### Proof a bibliography before printing

A catalogue row reads “Mapping QGIS in River Vale: A pocket atlas.” [Compare three printed references](https://bulldo.gs/jobs/document-review/?utm_source=github&utm_medium=referral&utm_campaign=tropy_bibliography_case#bibliography-case) to see which spelling survives Zotero export and which words the bibliography style changes. The exercise includes the original sheet and the typeset page.
