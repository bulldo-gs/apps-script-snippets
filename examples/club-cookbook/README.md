# Make a club cookbook from a response sheet

Two contributors called their recipe *Orchard Toast*. One used apple butter and the other used ricotta and pear. Make a proof that keeps their individual credits and instructions together. A third submission is still private.

## Make the first proof

1. Open [the workshop](https://bulldo.gs/demos/club-cookbook/) or open `workshop.html` from the downloaded kit in a current desktop browser. The example is loaded. The preview contains two recipes.
2. Change **Cookbook title** to your club name and choose **Build proof**. The title appears on every recipe.
3. Choose **Download editable proof** and open the resulting HTML file. Click a title, credit, ingredient list or set of directions to change it. Choose **Save revised copy** to keep your edits.
4. Choose **Print / save PDF**. Use Letter paper, 100% scale and turn off browser headers and footers. Each recipe begins on its own page. A long recipe can continue onto more pages. Compare the sample against [the two-page proof](./sample-proof.pdf) or open `sample-editable.html` for a ready-to-edit copy.

## Bring your own Sheets responses

Make a working copy of the Google Forms response sheet. Add or rename these five columns. Other columns, such as a form timestamp, can remain in the input.

| Column | What goes in it |
| --- | --- |
| Status | The editor types `Approved` after checking permission to print the recipe and credit. Every other value is omitted. |
| Recipe | The title printed on the recipe page. Duplicate titles are welcome. |
| Print credit | The contributor’s chosen credit, including a pseudonym or a group name if requested. |
| Ingredients | Keep each ingredient on a separate line within the cell. |
| Directions | Keep each instruction on a separate line within the cell. |

In Sheets select **File → Download → Comma-separated values (.csv)** on the response tab. Open the CSV in a text editor and paste the entire file into the workshop. The original submission order controls the print order. A missing field in an approved row stops the build and identifies that row. Use **Build proof** after each change. The downloaded proof contains only the printed fields of approved entries.

For a separate approved-only review in Sheets, open **Extensions → Apps Script** in a copy of your workbook. Paste `Code.gs`, save, then add an empty tab named **Review**. In its first cell enter `=COOKBOOK_APPROVED('Responses'!A1:E4)`. Replace `Responses` with the actual source tab name and extend the range to cover all its rows. Download the CSV from the original response tab. The function returns four columns and takes its order from the sheet. It reads only its input range. The print workshop accepts the original five-column CSV.

## Reuse the layout

The code, layout and fictional example can travel with a club handbook, committee workbook or print-shop handoff under the included MIT license. Include `LICENSE.txt` when redistributing the kit. A club can supply its own book title, recipes and credits. The optional script and browser workshop require no network calls to process the sheet. Share only the reviewed proof with the printer. The response CSV and workshop inputs can contain withheld material.

[Download the complete workshop](https://bulldo.gs/downloads/club-cookbook-workshop.zip)
