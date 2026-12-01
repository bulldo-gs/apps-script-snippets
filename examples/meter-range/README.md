# Show the most recent valid water meter reading in Node-RED

Someone submits a water reading through a Google Form. Later, another person enters an older reading they had written down. Which reading goes on the household display? This flow compares **reading dates**, keeps a real zero and flags missing or old data. It handles one register in cubic metres; it does not calculate consumption.

## Try the three examples

[Download the flow JSON](https://raw.githubusercontent.com/bulldo-gs/apps-script-snippets/main/examples/meter-range/latest-water-reading.json) using your browser’s Save As. In the Node-RED editor, choose **Menu → Import → select a file to import**, choose the JSON, click **Import**, then **Deploy**. Open the **Debug** sidebar. On the **Latest water reading** tab click the small button left of each example. The examples run locally when clicked.

| Button | Result in Debug |
| --- | --- |
| Out of order · zero | Yesterday’s **0 m³**, with status `current`. A blank and the word “offline” are skipped. An older 11.25 entered farther down cannot replace it. |
| Eight days old | **14.5 m³**, with status `stale` and its reading date. |
| Missing readings | Status `review` with a reason. The result has no numeric value. |

## Connect an existing private sheet

If the tab lives in the spreadsheet created by Home Assistant’s Google Sheets integration and you simply need the last entered rows, its own [Get data from Google sheet](https://www.home-assistant.io/actions/google_sheets.get_sheet/) action can do that. It counts from the bottom. The [integration](https://www.home-assistant.io/integrations/google_sheets/) can access only the document it created.

For a separately owned Form-linked sheet, use the following path **only if** you already operate an authorized [GSheet node](https://flows.nodered.org/node/node-red-contrib-google-sheets) with a dedicated service account that has **Viewer** access to the source file. The node requests broad Drive and Sheets API scopes. The file share grants access to the whole file even when your flow reads two columns. If it contains private form responses, use a separate private workbook containing just the meter table, shared only with the intended reader. The fictional flow also works without any Google connection.

1. Prepare two adjacent columns with exact headers **Reading date** and **Water m³**. Use the date the register was read. If you have a real Sheets date or timestamp in A2, a helper column with `=TEXT(A2,"yyyy-mm-dd")` returns its calendar date in the sheet’s timezone. Leave missing dates empty. Supply plain nonnegative decimal readings such as `0` or `12.75`. GSheet returns displayed values, so remove units, grouping separators and locale-specific decimal commas in the helper range. Keep units in the header.
2. In your own configured GSheet node, choose **Get Cells**, set the private document ID and a fixed two-column range including the header (for example, `'Water log'!A1:B500`), and leave **Flatten** off. New rows outside a bounded range need a larger range. Keep private IDs and account material inside your own configuration.
3. Wire a manual **Inject** to GSheet and wire its output directly to **Select latest valid reading**. Click **Deploy**, trigger that read and inspect **Reading and status** in Debug. The three sample buttons remain separate. A connector error can produce no new message: check its error and the prior result’s date before showing a reading.
4. Use `msg.payload.status`, `.date`, `.value` and `.unit` to label a display you already own. Show the age or an unavailable state for `stale` and `review`. The import ends at Debug; it creates no dashboard or Home Assistant sensor.

The flow skips invalid dates (including future UTC dates), blank cells, malformed readings and negatives. Freshness uses UTC calendar days and is recalculated on each run: seven days old is current, eight is stale. A conflicting pair on the latest valid date returns `review`; repeat entries with the same value are fine. For multiple genuine readings per day, use a timestamp-aware workflow. The result covers only the supplied range. An earlier valid reading may appear alongside a nonzero `skippedRows` count; check those rows before relying on it.

[Node-RED’s flow import instructions](https://nodered.org/docs/user-guide/editor/workspace/import-export) · [The household’s original Form-linked water-meter question](https://community.home-assistant.io/t/pull-data-from-google-sheet-into-dashboard/616521)

Tested with Node-RED 5.0.10 using the editor’s file import, Deploy and the three real inject buttons. We checked GSheet 1.1.2’s **Get Cells** handoff with a simulated Google response. No household data, Google credentials or dashboard were used in that test.

[MIT license](../../LICENSE)
