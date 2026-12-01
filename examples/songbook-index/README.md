# Number a songbook from Google Sheets

An editor has the songs and a printed index. Add the new book and its printed number to each matching OpenLyrics 0.8 song file. Keep the existing collection, titles, verses and formatting. The two sample songs and their lyrics were written for this kit.

[Download the practice kit](https://raw.githubusercontent.com/bulldo-gs/apps-script-snippets/b4c8bab88ce019cf624442d658ae5a1f674a9ff4/examples/songbook-index/songbook-index-kit.zip) · [Übung auf Deutsch](uebung-de.md)

## Try two songs

1. Unzip the kit. Open `Songbook.html` in your browser. Copy the tab-separated contents of `examples/index.tsv` into the index box.
2. Select both XML files in `examples/source/`. Choose **Prepare numbered copies**. Save the two downloads into a new folder.
3. Inspect the copies. In *River at Dusk*, the old book still has entry **2** and *Evening & Echoes* has **007**. *Lantern & bell* has **12b** in the new collection. Repeating the same index on the numbered copies returns identical file contents.

## Add to a Google Sheets template

To start with the two practice songs, import `examples/songbook-index.xlsx` in Sheets and select **Index!A1:C3**. Make sure C2 still displays **007** before continuing. To use your own index, set up columns A–C with the exact headings **file**, **songbook**, **entry**. Enter filenames including the extension. Set entry numbers to plain text before entering them, or use a custom number format such as `000`. Confirm the cell displays the intended printed number. Select the headers and data together.

In **Extensions → Apps Script**, copy `Code.gs` into a script file and create an HTML file named **Songbook** with the contents of `Songbook.html`. Save and reopen the spreadsheet. Choose **Songbook → Number song files… → Use selected Sheets cells**. If your template has an existing `onOpen` function, add the menu creation line there. The component reads the selected displayed values and lets the editor pick local XML files. The standalone HTML also works with three tab-separated columns copied from a sheet.

## Verify in the destination

Use a new training library with the Songs plugin enabled. For a class, ask the trainer to provide a separate practice profile or spare workstation so the exercise starts with an empty song list.

1. In OpenLP choose **File → Import → Song**. Click **Next** in the import wizard and set the format to **OpenLyrics or OpenLP 2 Exported Song**.
2. Click **Add Files…**. Select both XML files you downloaded in step 2 above from the **new** folder. The originals have identical names and do not contain the new collection.
3. Click **Next**. Wait for **Finished import.**, then click **Finish**. In the Songs library, select *River at Dusk*, click **Edit**, and open **Authors, Topics & Songbooks**. The printed numbers should be **2** for *Previous edition* and **007** for *Evening & Echoes*. Repeat with *Lantern & bell* and check **12b**. Both songs should appear exactly once in the empty rehearsal library.

OpenLP 3.1.7's actual importer saved both output files to a fresh rehearsal SQLite database. A second connection read back the strings **007**, **12b** and the earlier **2**. Both files passed the official OpenLyrics 0.8 schema. Try a disposable OpenLP library before bringing an edition into your working library. On import, existing song titles can result in duplicate songs. This workflow prepares files for a new edition and import into a separate library. [OpenLP song import](https://manual.openlp.org/songs.html#song-importer)

LyricConverter 3.3.11's OpenLyrics input normalized **007** to **7**. It preserved **12b** and the existing entry **2**. Keep the numbered XML as your edition master if leading zeros matter. Check the destination's value after conversion. [LyricConverter OpenLyrics input](https://github.com/ChrisMBarr/LyricConverter/blob/v3.3.11/src/app/convert/inputs/input-type-openlyrics.ts)

The tool accepts one UTF-8 OpenLyrics 0.8 song per file. It requires an exact filename match and checks entry collisions across all selected songs. It stops the batch on a missing file, duplicate filename, duplicate book/entry or conflicting existing number. If the same printed book can intentionally reuse a number, separate those sections in your collection name. Save to a new folder. Each changed XML copy records an updated modification timestamp. Songs outside the selection are outside the collision check.

## Incorporate it into your edition

The MIT license covers the component and the original samples. Include `LICENSE.txt` when redistributing them. You can change the menu name and instructions to fit your template. Your own collection's lyrics and any third-party songs retain their separate rights.
