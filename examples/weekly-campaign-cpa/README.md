# Why did a $60 acquisition show up as $120?

A weekly client scorecard combines daily Google Ads spend and a CRM breakdown. Campaign C001 spent $120 once. It recorded one purchase in each of two CRM rows. Joining before totaling repeats the same $120 twice. Dividing the resulting $240 by two reports a $120 cost per acquisition (CPA). The two original exports support $60.

## Try the miniature report

1. In a blank Google spreadsheet create tabs named `Ads`, `CRM` and `Report`. Paste the contents of [ads.tsv](ads.tsv) and [crm.tsv](crm.tsv) into A1 of their respective tabs. Headers belong in row 1. Keep campaign IDs as plain text, particularly IDs with leading zeros.
2. In Extensions → Apps Script paste [CampaignCPA.gs](CampaignCPA.gs) into the editor and save. In Report!A1 enter `=CAMPAIGN_CPA(Ads!A2:C50,CRM!A2:C50)`. The formula reads only the ranges passed in. The sample uses one currency and whole cents.
3. In C001's row check **1 Ads row, 2 CRM rows, $120 spend, 2 purchases, $60 CPA**. C002 should show $60 spend and 3 purchases, or $20 each. C003 spent $24 on zero purchases and has a blank CPA. Across the fixture spend is $204 and purchases total 5. Use $204 / 5 = **$40.80** for the combined scorecard. Averaging campaign CPAs gives the wrong result.
4. Change the second C001 purchase count from 1 to 3. C001 should still have $120 spend and now have a $30 CPA. Delete the C003 CRM row to see the separate missing-source warning. Restoring the fixture reproduces the original result.

The row warning flags where a raw join would repeat a source row. It cannot tell whether two source rows are distinct real purchases. Check the CRM breakdown and remove overlapping totals upstream. Use the same attribution window, time zone and currency for both sources. If reports cover multiple clients, split each client's exports before running this example. Count each acquisition once. Reconcile both source totals before reporting CPA.
