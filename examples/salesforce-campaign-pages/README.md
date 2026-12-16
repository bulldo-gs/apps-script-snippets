# Keep the last page of your weekly Salesforce campaign report

The Monday report promises three campaigns. Its first REST Query response contains two. If you stop there, Partner event disappears from the report.

1. Open a blank Google Sheet. Under **Extensions → Apps Script**, paste [CampaignPages.gs](./CampaignPages.gs), save, and run `publishCampaignSample`. The sample reads two fictional response pages. It needs access to the current spreadsheet and makes no network requests.
2. Open the new tab. Find the three campaigns below. A zero means a measured zero. A blank means no response count was supplied.
3. Return to Apps Script and run `tryMissingCampaignPage`. The execution log reports a missing continuation. Check the spreadsheet: the previous three rows remain, and there is no new report tab.
4. Try `tryRepeatedCampaignPage` to see why following the same cursor again should stop a refresh.

| Campaign ID | Campaign | Responses |
| --- | --- | ---: |
| DEMO-01 | Renewals | 8 |
| DEMO-02 | Workshop | 0 |
| DEMO-03 | Partner event | |

For a SOQL Query export, read each page’s records **before** testing `done`. While `done` is false, use the response’s `nextRecordsUrl` to retrieve the next page. The exercise checks for duplicate IDs and matches the assembled row count to `totalSize` before touching the spreadsheet. It demonstrates the handoff between pages using local fixtures. A live integration needs its own authenticated fetcher, and a saved Salesforce report uses a different API.

[Salesforce’s query locator walkthrough](https://developer.salesforce.com/blogs/2022/12/processing-large-amounts-of-data-with-apis-part-1-of-2) · [Google Sheets JSON import guide](https://bulldo.gs/import-json-from-an-api-in-google-sheets/#salesforce-query-pages)
