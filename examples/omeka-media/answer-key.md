# Instructor answer key

| Identifier | Item title | Attached media in source-row order |
|---|---|---|
| 007 | Square mark, web icons | icon-192.png, icon-512.png |
| A-12 | Home screen mark | apple-touch-icon.png |

The source sheet alternates the two objects. Grouping must therefore work across nonadjacent rows. The comma in the first title belongs inside a single CSV field. The pipe in its output cell separates two media URLs after the CSV row is parsed.

For an extension exercise, change the title on the final source row or repeat the first source row. The formula identifies the problematic row before anyone runs a second import.

**What the rehearsal established.** The Google Sheets custom function generated the two item rows in the supplied CSV. Omeka S 4.2.1 with CSV Import 2.6.2 imported that download into a fresh practice database. The API returned the expected item titles, identifiers and media order. All three stored file hashes matched their source images. A separate run of the released module's media mapper exposed two wrong settings. Disabling the multivalue option passed the entire joined cell as a single URL. Selecting the Media import type with splitting enabled returned only the first URL in the cell. We tested those two settings at the mapping stage. We did not apply a bad import to a live collection.

**How to interpret a failure.** If the first identifier is `7`, check the source column's type and re-import the text. If a remote host rejects a download, verify that the institution has the right to use its image and that the URL returns the file, then rerun in a fresh practice set. The example does not test your institution's file policies.

[Official importer release](https://omeka.org/s/modules/CSVImport/) · [A collection manager's question about bundling files](https://forum.omeka.org/t/how-to-bundle-media-files-to-1-item-metadata-entry/18872)
