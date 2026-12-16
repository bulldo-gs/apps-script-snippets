# Keep last month's client score after the live report refreshes

A client moves from 80 to 84. Did they gain four points, or four percent? Freeze the November scores, refresh the report in December, and the archive will show **+4 points and +5%** for the same account even if its row moves.

1. In a spare spreadsheet, name an empty tab **Live scores**. Select columns A and B and choose **Format → Number → Plain text**. Keep column C numeric. Paste [month-one.tsv](month-one.tsv) in A1. Column A is the report period in YYYY-MM format, independent of the day you run the close. IDs must be stable text such as A17 or 0012.
2. In **Extensions → Apps Script**, paste [CloseScores.gs](CloseScores.gs), save, and run **closeScoreMonth**. Approve spreadsheet access if prompted. Reopen the sheet and inspect **Closed scores**. The two November rows contain the actual values at close.
3. Replace the input table with [month-two.tsv](month-two.tsv). Run the same function. Read A17's December row. Its November 80 is matched by account ID even though A17 moved from first to last. B04 moves from 0 to 12; a relative percentage would divide by zero. C09 is new and has no prior score.
4. Change the current score of A17 from 84 to 99 and run the December close again. The archive still has five rows of data. The December score remains 84. A correction to a closed report deserves a separately reviewed restatement.

The archive covers one book of accounts scored from 0 to 100. Use one period per input and remove stale input rows when replacing a longer export. Close before refreshing the live source. It cannot recover values that disappeared before the first close. Only the immediately preceding calendar month qualifies for comparison. Keep **Closed scores** dedicated to this output. No timer is installed.
