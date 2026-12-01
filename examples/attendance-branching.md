# Rehearse two paths through a Google Form

Make an unpublished practice form for a fictional workshop. Give it three sections in the order below. Keep responses empty. Only the section titles, routing question and answer labels must match the script exactly.

| Section | Add to the form |
| --- | --- |
| Opening section | Add an optional short-answer question called “Workshop code”, then a **required Multiple choice** question called **How will you join?**. Use **In person** and **Online** as its two choices. Leave “Other” off. |
| **In-person arrival** | Add “Meet in Room 2 at 10:00.” as a description. |
| **Online joining instructions** | Add “Use the joining link in your calendar invitation.” as a description. |

1. In the form editor, open the three-dot menu and choose **Script editor** or **Apps Script**. Copy [setBranching.gs](../snippets/setBranching.gs) into the editor, save, select **setBranching**, and click **Run**. Read Google's form-access prompt before authorizing the run.
2. In Preview choose **In person**, then **Next**. Expect the Room 2 instructions followed by **Submit**. The online instructions should stay hidden.
3. Open a fresh preview, choose **Online**, then **Next**. Expect the calendar-invitation instructions followed by **Submit**. The room instructions should stay hidden. Stop at the button in both rehearsals.
4. Move “Workshop code” below the attendance question within the opening section. Run the script again and repeat both previews. Try renaming a branch and running once more. The title check should stop before changing either route.

After a fictional online class, [reconcile the five fictional Zoom visits](https://bulldo.gs/parse-csv-attachments-from-gmail-in-google-sheets/?utm_source=github&utm_medium=workshop&utm_campaign=zoom-reconnect#zoom-rejoin). One learner reconnects after an eight-minute gap. Move the second join four minutes before the first visit ends and see how much connected time the spreadsheet can support.

If you edit locally with clasp, [insert the routing script or inspect each configured choice from VS Code](forms-routing-in-vscode.md).

To adapt an existing three-section form, work on a private copy first. Update the question title, answer labels and section titles at the top of the script. It replaces navigation for those two answers and the first branch’s exit. Keep other routing questions out of the opening section and the first branch. The helper also stops for other dropdowns in those two sections because Apps Script only exposes the navigation getter for multiple-choice answers. The final section ends at the form’s Submit button.

Google documents that a page break controls navigation after the page before it. An answer-based route takes precedence when the respondent completes its page. [PageBreakItem navigation](https://developers.google.com/apps-script/reference/forms/page-break-item#setGoToPage(PageNavigationType)) · [MultipleChoiceItem choices](https://developers.google.com/apps-script/reference/forms/multiple-choice-item#createChoice(String,PageBreakItem))
