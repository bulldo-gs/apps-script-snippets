# Quote an English-to-Spanish handover

[Download the editable quote workbook, native OmegaT project and Sheets function (.zip)](https://github.com/bulldo-gs/apps-script-snippets/releases/download/omegat-quote-weights-v1/omegat-translation-quote.zip)

Your client has four short instructions for the front desk. You agreed to charge a fictional USD 0.20 per source word and 30% of that rate for each exact internal repetition after its first appearance. Prepare a full-rate offer and a second offer under that agreement.

## Count the source in OmegaT

1. In OmegaT, open the **desk-handover** folder as an existing project. Choose **Tools → Statistics**. Read the **Words** column. The fixture has four segments and 22 words in total. Three unique segments account for 17 words.
2. Find the second occurrence of **Pack the blue return envelope.** Its five words make up the internal repetition. The first occurrence still earns the full rate.
3. Select **Place three entry cards on the table.** The supplied English-to-Spanish reference memory suggests a sentence about **two** cards. Check the quantity before accepting a translation. This source segment occurs once. The agreed internal-repeat weight gives it the full rate.
4. For a control, change the **second** envelope's color in `source/desk.txt` from **blue** to **red**. Save and reload the project. The words now read 22 total and 22 unique. If you remove the reference memory from a fresh copy of the original project, the original 22 and 17 counts stay the same.

## Compare the two offers

Open **translation-quote.xlsx** in LibreOffice Calc or import it into Google Sheets. The yellow cells take the two counts, the rate per word and the agreed repeat weight. A 30% weight pays USD 0.06 for each repeated word.

| Source | All words | Words in unique segments | Full rate | With agreed weight |
| --- | ---: | ---: | ---: | ---: |
| Original instructions | 22 | 17 | USD 4.40 | USD 3.70 |
| One envelope color changes | 22 | 22 | USD 4.40 | USD 4.40 |

Change the original project's weight to 100% and both offers return USD 4.40. At 0% the second offer is USD 3.40. The worksheet rounds each total to cents. Use your own agreed terms for a real job. This exercise applies a single rate to words in unique source segments. A contract that prices fuzzy or exact translation-memory matches separately needs a separate match analysis.

## Bring a new count into Google Sheets

In a spreadsheet you control, paste **omega-words.gs** into **Extensions → Apps Script** and save. Paste the one-line contents of **word-counts.json** into F2. Enter `=OMEGAWORDS(F2)` in G2 with the next two cells empty. It returns **22, 17, 5** across the row. After a source edit, update the two counts in the JSON and the result recalculates.

For another project, use the `total.words` and `unique.words` values in OmegaT's `omegat/project_stats.json`. The supplied JSON shows the only fields the function needs. Other fields can include local paths and client file names. Leave them out of a shared sheet. You can also enter the two counts directly in the quote workbook.
