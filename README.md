# apps-script-snippets

Copy-paste [Google Apps Script](https://developers.google.com/apps-script) snippets for
everyday Google Sheets and Workspace automation — transposing ranges, splitting names,
syncing calendars, and more. Each snippet is small, dependency-free, and ready to drop
into the Apps Script editor (**Extensions → Apps Script**).

Maintained by **[bulldo.gs](https://bulldo.gs)** — tools that gnaw through Google
Workspace busywork.

## Try your first snippet in Google Sheets

Column 26 is Z. What comes after it? Try the function in a blank spreadsheet.

1. Open [the column-to-letter source](snippets/columnToLetter.gs) and copy the whole file.
2. In a blank Google Sheet, open **Extensions → Apps Script**. Replace the sample code in **Code.gs** with the copied source, save the project, and return to the sheet.
3. Enter `26` in **A1** and `=columnToLetter(A1)` in **B1**. B1 should show **Z**. Change A1 to `27` and B1 should update to **AA**.

Try `16384`, then `16385`. The labels move from **XFD** to **XFE**. The function computes a name even when your tab has fewer columns. [See the tested Sheets boundaries and input examples](https://bulldo.gs/convert-a-column-number-to-a-letter-in-google-sheets/#column-limits), or [browse the snippet catalog](#snippets).

## Try a Sheets example in your coding assistant

A library import has two copies with the same barcode. Can your assistant identify which row needs review? [Open the local spreadsheet rehearsal](mcp-examples/README.md#install-the-desktop-bundle) and ask it to run the duplicate-barcode case. The included rows produce `Repeated barcode on row 3.` The exercise runs locally and needs no Google account.

## Insert a function in Vim

Clone the repository into Vim’s optional packages directory (Vim 8.1 or newer):

```sh
git clone --depth 1 https://github.com/bulldo-gs/apps-script-snippets.git \
  ~/.vim/pack/bulldogs/opt/apps-script-snippets
```

Open your local Apps Script file. Run `:packadd apps-script-snippets`, then
`:BulldogsSnippet columnToLetter` to insert the function at the next line.
Type `:BulldogsSnippet ` and press Tab to choose another function. One undo
restores your file. [Vim package help](doc/bulldogs.txt)

## Schedule a weekly Gmail reply

[Preview a Thursday-to-Monday out-of-office reply](examples/weekly-gmail-reply/) for a part-time working week. Compare spring and autumn clock changes, choose who receives replies and check how the script handles a manual holiday.

## Diagnose a form-submit event

If a confirmation handler expects `e.response` or `e.namedValues`, the [local submit-event skill](skills/apps-script-submit-event/SKILL.md) distinguishes two submission shapes, a manual editor invocation and incomplete evidence. Rehearse with field names only. Install it in the project where you want to use it:

```sh
npx skills add bulldo-gs/apps-script-snippets --skill apps-script-submit-event
```

## Before handing a clasp project to a client

[Install the clasp handoff hook](examples/clasp-handoff-check/) to check every file in the local upload preview against that client’s reviewed inventory. It names a missing menu and an unexpected test runner even when the file count stays the same.

For a client reviewing an add-on release, compare the explicit OAuth scopes in their last and next revisions. The [GitHub CLI scope reviewer](https://github.com/bulldo-gs/gh-apps-script-scopes) lists additions and removals across every Apps Script manifest and flags a move from read-only Sheets access to read/write.

## Before merging exported scripts

The [silent function override exercise](examples/function-overrides/) locates
same-name top-level functions across explicitly selected .gs/.js files. Its
MIT local parser reports names, files and lines without running or uploading
project source. Try the original collision/fixed fixtures first; valid syntax
and an intentional override remain distinct from a syntax error.

## Snippets

Copy-paste snippets across Google Sheets, Gmail, Drive, Docs,
Calendar, Forms, and Slides.

### Sheets

| Script | What it does | Walkthrough |
|--------|--------------|-------------|
| [`transposeRange.gs`](snippets/transposeRange.gs) | Transpose a range (rows ↔ cols), padding jagged rows so `setValues` never throws | [Guide](https://bulldo.gs/transpose-a-range-in-google-sheets/) |
| [`sumByMatchingValue.gs`](snippets/sumByMatchingValue.gs) | Sum a column where another column matches a key | [Guide](https://bulldo.gs/sum-a-column-by-a-matching-value-in-google-sheets/) |
| [`splitFullName.gs`](snippets/splitFullName.gs) | Split a full name into first / last across columns | [Guide](https://bulldo.gs/split-a-full-name-into-first-and-last-in-google-sheets/) |
| [`sortByMultipleColumns.gs`](snippets/sortByMultipleColumns.gs) | Sort a sheet by multiple columns (multi-key) | [Guide](https://bulldo.gs/sort-a-sheet-by-multiple-columns-in-google-sheets/) |
| [`highlightDuplicateValues.gs`](snippets/highlightDuplicateValues.gs) | Highlight every cell whose value appears more than once | [Guide](https://bulldo.gs/highlight-duplicate-values-in-google-sheets/) |
| [`addCheckboxToCell.gs`](snippets/addCheckboxToCell.gs) | Insert checkboxes down a column | [Guide](https://bulldo.gs/add-a-checkbox-to-a-cell-in-google-sheets/) |
| [`removeDuplicateRows.gs`](snippets/removeDuplicateRows.gs) | Remove duplicate rows | [Guide](https://bulldo.gs/remove-duplicate-rows-in-google-sheets/) |
| [`setupHeader.gs`](snippets/setupHeader.gs) | Freeze the header row | [Guide](https://bulldo.gs/freeze-the-header-row-in-google-sheets/) |
| [`deleteEmptyRows.gs`](snippets/deleteEmptyRows.gs) | Preview empty rows before deleting them; preserve blank-display formulas | [Guide](https://bulldo.gs/delete-empty-rows-in-google-sheets/) |
| [`getUniqueColumnValues.gs`](snippets/getUniqueColumnValues.gs) | Get unique values from a column | [Guide](https://bulldo.gs/get-unique-values-from-a-column-in-google-sheets/) |
| [`getLastRowInColumn.gs`](snippets/getLastRowInColumn.gs) | Find the last row with data in a column | [Guide](https://bulldo.gs/find-the-last-row-with-data-in-a-column-in-google-sheets/) |
| [`columnToLetter.gs`](snippets/columnToLetter.gs) | Convert a column number to a letter | [Guide](https://bulldo.gs/convert-a-column-number-to-a-letter-in-google-sheets/) |
| [`alternateRowColors.gs`](snippets/alternateRowColors.gs) | Alternate row colors with a script | [Guide](https://bulldo.gs/alternate-row-colors-with-a-script-in-google-sheets/) |
| [`protectSummaryRange.gs`](snippets/protectSummaryRange.gs) | Protect a range from editing | [Guide](https://bulldo.gs/protect-a-range-from-editing-in-google-sheets/) |
| [`autoResizeAllColumns.gs`](snippets/autoResizeAllColumns.gs) | Auto-resize columns to fit text | [Guide](https://bulldo.gs/auto-resize-columns-to-fit-text-in-google-sheets/) |
| [`trimAllCells.gs`](snippets/trimAllCells.gs) | Trim whitespace from every cell | [Guide](https://bulldo.gs/trim-whitespace-from-every-cell-in-google-sheets/) |
| [`importJsonFromApi.gs`](snippets/importJsonFromApi.gs) | Import JSON from an API | [Guide](https://bulldo.gs/import-json-from-an-api-in-google-sheets/) |

### Gmail

| Script | What it does | Walkthrough |
|--------|--------------|-------------|
| [`sendWithAttachment.gs`](snippets/sendWithAttachment.gs) | Send an email with an attachment in Gmail | [Guide](https://bulldo.gs/send-an-email-with-an-attachment-in-gmail/) |
| [`labelBySearch.gs`](snippets/labelBySearch.gs) | Label emails matching a search query in Gmail | [Guide](https://bulldo.gs/label-emails-matching-a-search-in-gmail/) |
| [`saveAttachmentsToDrive.gs`](snippets/saveAttachmentsToDrive.gs) | Save Gmail attachments to a Drive folder in Gmail | [Guide](https://bulldo.gs/save-gmail-attachments-to-drive-in-gmail/) |
| [`forwardMatchingEmails.gs`](snippets/forwardMatchingEmails.gs) | Forward matching emails automatically in Gmail | [Guide](https://bulldo.gs/forward-emails-automatically-in-gmail/) |

### Drive

| Script | What it does | Walkthrough |
|--------|--------------|-------------|
| [`listAllFiles.gs`](snippets/listAllFiles.gs) | List all files in a folder | [Guide](https://bulldo.gs/list-all-files-in-a-folder-in-google-drive/) |
| [`getOrCreateFolder.gs`](snippets/getOrCreateFolder.gs) | Create a Drive folder only if it doesn't exist | [Guide](https://bulldo.gs/create-a-folder-if-it-does-not-exist-in-google-drive/) |

### Docs

| Script | What it does | Walkthrough |
|--------|--------------|-------------|
| [`replaceInDoc.gs`](snippets/replaceInDoc.gs) | Find and replace text in a Google Doc | [Guide](https://bulldo.gs/find-and-replace-text-in-a-google-doc-in-google-docs/) |

### Calendar

| Script | What it does | Walkthrough |
|--------|--------------|-------------|
| [`createCalendarEventFromRow.gs`](snippets/createCalendarEventFromRow.gs) | Turn spreadsheet rows into Google Calendar events (idempotent) | [Guide](https://bulldo.gs/create-a-calendar-event-from-a-spreadsheet-row-in-google-calendar/) |
| [`listTodayEvents.gs`](snippets/listTodayEvents.gs) | List today's calendar events | [Guide](https://bulldo.gs/list-todays-calendar-events-in-google-calendar/) |
| [`exportOccurrenceReport.gs`](snippets/exportOccurrenceReport.gs) | Export individual Google Calendar occurrences, including the original and current time of a moved meeting | [Worked example](https://bulldo.gs/sync-google-calendar-events-to-a-spreadsheet-in-google-sheets/?via=github_calendar_report#occurrence-report) |
| [`createWeeklyStandup.gs`](snippets/createWeeklyStandup.gs) | Create a recurring event | [Guide](https://bulldo.gs/create-a-recurring-event-in-google-calendar/) |

### Forms

| Script | What it does | Walkthrough |
|--------|--------------|-------------|
| [`getPrefillUrl.gs`](snippets/getPrefillUrl.gs) | Build a pre-filled form URL | [Guide](https://bulldo.gs/build-a-prefilled-form-url-in-google-forms/) |
| [`setBranching.gs`](snippets/setBranching.gs) | Give each attendance choice its own terminal section | [Practice form](examples/attendance-branching.md) · [Guide](https://bulldo.gs/jump-to-a-section-based-on-an-answer-in-google-forms/) |
| [First registration recorder](examples/forms-first-registration/) | Distinguish a corrected response from a second registration with identical answers | [Confirmation guide](https://bulldo.gs/email-the-respondent-after-form-submission-in-google-forms/#registration-edits) |

### Slides

| Script | What it does | Walkthrough |
|--------|--------------|-------------|
| [`createSlidesFromRows.gs`](snippets/createSlidesFromRows.gs) | Create a slide for each row | [Guide](https://bulldo.gs/create-a-slide-for-each-row-in-google-slides/) |

### Apps Script

| Script | What it does | Walkthrough |
|--------|--------------|-------------|
| [`createDailyTrigger.gs`](snippets/createDailyTrigger.gs) | Run a script every day at a set time | [Guide](https://bulldo.gs/run-a-script-every-day-at-a-set-time-apps-script/) |

## Rehearse examples in a coding assistant

[Install the Gemini CLI extension or connect another MCP client](mcp-examples/) to inspect the actual Apps Script and its sample rows. Try asking what happens if two library copies share a barcode, a cookbook editor withholds a recipe, or a field surveyor moves the trip column. The server runs the selected example on the included practice data.

## Worked examples

- [Switch scoreboard sides in OBS](examples/obs-score-desk/). Install a local Lua control, award the next point to the original competitor and switch the sides back.
- [Call the next class in OBS](examples/obs-class-title/). Reorder a horse-show rundown and cue a new class while the current title stays on program.

- [Which release kept 007 in the CSV?](https://bulldo.gs/jobs/tagged-export-check/) Clone a fictional Sheets exporter offline and compare the same item IDs across two Git tags before writing a support reply.

- [Build a weekly report under your agency name](examples/agency-client-report/). Export two fictional clients separately and check the click-through rates before sharing a report.

- [Compare two repeat-purchase model solvers](examples/repeat-purchase-fit/compare-starts.ipynb). [Read the executed results in Jupyter](https://nbviewer.org/urls/rawcdn.githack.com/bulldo-gs/apps-script-snippets/6e17dd4b33a7d51c234f282f3205871fbd8e9961/examples/repeat-purchase-fit/compare-starts.ipynb) or inspect the [240-row practice sheet](examples/repeat-purchase-fit/repeat-purchase-weeks.csv), then run the notebook to see whether six initial fits agree. If you have individual orders, start with the [same-day purchase exercise](https://nbviewer.org/urls/rawcdn.githack.com/bulldo-gs/apps-script-snippets/6e17dd4b33a7d51c234f282f3205871fbd8e9961/examples/repeat-purchase-fit/count-purchase-periods.ipynb).

- [Inspect a wrapped API response in Bruno](examples/bruno-sheets-import/). Preview three JSON responses before choosing what goes into a Google Sheet.

[Draw one survey line per trip in QGIS](examples/survey-legs/README.md). Project a waypoint table from Sheets, compare two trip lines against an interleaved control, and review ambiguous observations.

[Enter a shop payout in GnuCash](examples/etsy-payout/README.md). Prepare balanced split transactions in Sheets and watch the clearing account empty when the transfer arrives. [Settle a posted customer invoice when the processor withholds a fee](examples/etsy-payout/gnucash-invoice-processor-fee.md).

[Find which wholesale price a proposed Shopify CSV would remove](examples/shopify-catalog-price-review/). Compare two B2B catalogs privately in OpenRefine and reuse the exercise in a merchant handbook.

[Check a research bibliography that shows six rows but four records in OpenRefine](examples/bibliography-record-groups/). Compare a blank author with a genuinely missing publication.

[Check which workbook an earlier WooCommerce buyer can download](examples/woocommerce-workbook-revisions/README.md). Compare replacing a file with adding a second edition in a disposable shop.

[Check a local Apps Script file for legacy Rhino syntax](examples/rhino-migration/README.md), then run a scratch V8 project to catch a year value that still changes after parsing succeeds.

[Build a weekly field report from a Sheets CSV](examples/weekly-field-report/README.md). Print completed shifts, check incomplete entries, and see the weekly total in English or French.

[Read the latest water meter entry from Sheets in Node-RED](examples/meter-range/README.md). Try three fictional ranges first, then connect an existing private reader and keep dates, zero and stale values visible.

[Preview two Home Assistant meter readings before adding a Sheets row](examples/meter-snapshot/README.md). The importable script preserves a real zero and asks for review when either tariff reading is unavailable.

[Rehearse a Sheets catalog import in the Firestore emulator](examples/firestore-catalog/README.md). Preserve a leading-zero SKU, then see what happens when one row of a two-row import would overwrite it.

[Number OpenLyrics songs from a Google Sheet](examples/songbook-index/README.md). Add printed songbook entries such as `007` and `12b` to copies of existing songs and check the result in OpenLP.

[Stage three spreadsheet holdings as two Koha catalogue records](examples/koha-holdings/README.md). Keep text barcodes and branch assignments when two copies share a title ID. An editable Sheets function and offline MARCXML export are included.

[Prepare an Omeka S multi-image item import in Google Sheets](examples/omeka-media/README.md). Combine nonadjacent source rows, preserve a text identifier such as `007` and verify file order in a practice collection.

[Import a research photo log from Sheets into Tropy](./examples/tropy-photo-import/) and check the archive references before a repeat import.

[Reconcile two workshop door lists after a pretix transfer](./examples/workshop-transfer/). Follow one paid test position from December to January while another attendee with the same name stays in December.

[Reprint one cassette download card](./examples/label-download-inserts/). Give the printer one replacement sheet for the witnessed spoil and keep each release copy tied to its own code.

[Find a hand-soldered part on a KiCad interactive BOM](./examples/kicad-assembly/). Reconcile buying, vendor placement and bench fitting by reference on a five-footprint board.

[Keep the last page of a Salesforce campaign report](./examples/salesforce-campaign-pages/). Rehearse a complete weekly refresh, then break its continuation and check that the last complete Google Sheet survives.

[Freeze a monthly client score](examples/monthly-score-close/). Compare changing reports by account ID, including new accounts and zero baselines.

[Reconcile campaign spend and CRM purchases before a weekly client report](./examples/weekly-campaign-cpa/). Catch a repeated spend row and check the true cost per acquisition against both source totals.

[Read Zotero child notes in separate Sheets or Excel columns](./examples/zotero-note-columns/). Export a Zotero collection, retain note IDs and citations, and keep formula-like words as text.

[Open the toaster repair notebook in Google Colab](https://colab.research.google.com/github/bulldo-gs/apps-script-snippets/blob/main/examples/repair-outcomes/toaster-repair-bounds.ipynb) or [read it here](examples/repair-outcomes/toaster-repair-bounds.ipynb). Decide whether a 53% repair claim holds when 67 outcomes are missing. Run the same four counts in the [companion Sheets exercise](https://bulldo.gs/demos/repair-outcomes/). The notebook and its Open Repair Alliance data use CC BY-SA 4.0.

## How to use

1. For Sheets, open **Extensions → Apps Script**. For the branching example, open the script editor from the Form’s three-dot menu.
2. Paste a snippet into the editor.
3. Adjust the column/range constants at the top of the function to match your sheet.
4. Run it, or attach it to a trigger or custom menu.

Need a custom variant from one sentence? [Gnaw](https://bulldo.gs/gnaw) writes the
Apps Script for you — fields, triggers, and edge cases handled.

## Citing the software and the repair data

For the Apps Script library, choose **Cite this repository** on GitHub, or use [CITATION.cff](CITATION.cff). Cite **bulldo.gs** as the organizational author of *apps-script-snippets*. Include the commit you used if readers need to reproduce a particular result.

For the [toaster repair notebook](examples/repair-outcomes/toaster-repair-bounds.ipynb), credit the Open Repair Alliance and its contributing partners for the October 2026 data, and bulldo.gs for the filtering, counts and teaching exercise. The notebook links to the source release, pinned data revision, counting script and CC BY-SA 4.0 terms.

## License

[MIT](LICENSE) © bulldo.gs — use freely; attribution appreciated.

## Contributing

Snippets should be small, single-purpose, dependency-free, and documented with a
one-line header comment that links to a walkthrough. PRs welcome.

### English → Spanish translation workshop

[Reuse approved spreadsheet sentences in OmegaT / Reutiliza frases aprobadas en OmegaT](examples/omegat-workshop/). Open the editable worksheet, check the changed quantity in OmegaT, then generate the corrected Spanish instructions.

[Quote a job with internal repetitions](examples/omegat-workshop/quote/). Compare the full source count and the client’s agreed weight, then check a changed quantity in OmegaT.
