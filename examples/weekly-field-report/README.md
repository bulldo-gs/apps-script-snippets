# Build a weekly field report from a Sheets CSV

A supervisor has Monday and Wednesday’s completed shifts and Thursday’s start time. The handoff should show the hours worked, leave Thursday available for correction, and omit the days nobody filled in.

[See the sample PDF](sample.pdf) · [Download the project, instructions and sample PDF in one ZIP](https://bulldo.gs/downloads/weekly-field-report.zip)

## Make the sample

1. Unzip the project in a new folder. Using the source from GitHub instead? Save [report.typ](report.typ) and [shifts.csv](shifts.csv) together.
2. Install the [Typst CLI](https://github.com/typst/typst#installation) if needed. In the project folder run `typst compile report.typ weekly.pdf`. This project uses standard Typst and compiles offline. Tested with Typst 0.14.2.
3. Open **weekly.pdf**. Monday contributes 7 h 30 min and Wednesday contributes 5 h 45 min. The weekly total is **13 h 15 min**. Thursday is flagged for its missing end time. Tuesday has no entry. To print French labels, run `typst compile --input lang=fr report.typ semaine.pdf`. Site names and notes print in the language supplied.
4. Change Thursday’s end in the sample from blank to **12:15**, save the CSV and compile again. Thursday moves into completed workdays. The total is now **17 h 45 min**.

## Prepare a week from your own responses

In a **new staging tab** in Google Sheets, use this exact header row: `date,start,end,site,notes,receipt_label`. Keep the Form response tab as your source. Lay out one Monday–Sunday week for one worker, with **one row per day**, even on days off. If a single response has separate weekday questions, copy each day’s answers into its own staging row. Use the work date, not the response submission timestamp.

| Column | What to enter |
| --- | --- |
| date | The calendar date as YYYY-MM-DD. Use seven consecutive dates starting on Monday. |
| start, end | Same-day, local 24-hour clock times such as 07:30 and 15:00. Use HH:MM with leading zeros. |
| site, notes | Optional job label and a short note. Blank values are omitted. |
| receipt_label | Optional internal reference such as R-07. This field prints as text; use a label safe for the report’s readers. |

For real date/time cells, set the staging sheet’s **display format** to four-digit year, two-digit month and day with hyphens, and two-digit 24-hour hours and minutes. Choose **File → Download → Comma-separated values (.csv)** while that tab is selected. Save its export as **shifts.csv** next to **report.typ**. Check the first row, dates and time text in the CSV, then compile. A CSV exporter handles notes containing commas or quotation marks.

A row with only its date disappears from the body. A note or receipt label without times is kept for review. A missing or malformed time, end at or before start, or an overnight shift goes to the review section and adds zero minutes to the total. Duplicate, out-of-order or missing dates stop the build. Fix the CSV and compile again before sharing the new PDF.

This report compares local clock times for a single continuous day shift. Handle split shifts, unpaid breaks, overnight or clock-change shifts in a workflow that records them explicitly. The project starts with an exported staging CSV and writes a local PDF; any Forms collection, Drive filing or delivery remains in your own workflow.

The German monthly [Stundenzettel template](https://typst.app/universe/package/stundenzettel/) is another option for teams that already track daily hours and rates. [Typst PDF documentation](https://typst.app/docs/reference/pdf/) · [MIT license](https://github.com/bulldo-gs/apps-script-snippets/blob/main/LICENSE)
