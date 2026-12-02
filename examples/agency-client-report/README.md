# Weekly reports under your agency's name

Turn one client's weekly spreadsheet export into a stand-alone, printable HTML report. It includes an agency name and accent color, totals across locations, location-level results and creative ranked by recorded clicks. Clients receive a static file with no scripts, sample accounts, or editable source data.

[Download the report maker and both fictional spreadsheets as a ZIP](https://github.com/bulldo-gs/apps-script-snippets/releases/download/agency-client-report-v2/agency-client-report-kit.zip).

### A reporting desk inside WordPress

An agency can install the same editor on a client's site and link it from a White Label CMS welcome panel. Open the Elm Studio panel, enter your agency name, and save a report from the sample spreadsheet rows. The installable ZIP includes the editor, its MIT license and the handoff instructions for a second site.

[Try the client dashboard in WordPress Playground](https://playground.wordpress.net/?blueprint-url=https%3A%2F%2Fbulldo.gs%2Fdemos%2Fclient-handoff%2Freporting-desk.json) · [Download the WordPress plugin](https://bulldo.gs/demos/client-handoff/weekly-client-report-1.0.1.zip)

### Run the standalone editor

1. Extract the ZIP and open `agency-client-report.html` in a current desktop browser. The tool runs offline.
2. Open `harbor-market.tsv` in a spreadsheet, or open it in a text editor. Copy the header and all three weekly totals, then paste them into **Tab-separated rows**. You can also load these figures with the Harbor Market example button.
3. Set your agency name and accent color. Select **Review client report**. Harbor Market has 13,000 impressions, 250 clicks, a 1.92% combined click-through rate and USD 215.00 spend. Gift guide leads with 160 clicks across two locations.
4. Select **Save client HTML**. Open the new file and check its title, data and agency name. You may send this exported report to your client, or print it to PDF.
5. Duplicate the blank report maker for a second client and paste the contents of `elm-studio.tsv`. Choose the appropriate agency branding and save again. The Elm Studio report has 3,000 impressions, 50 clicks, a 1.67% click-through rate and CAD 55.00 spend. Workshop has zero impressions and its rate is shown as a dash.

## Count weekly visitors for one client

Choose **Try a week with a verified weekly count**. The fictional Harbor Market inputs contain two daily visitors on Monday, two on Tuesday and a weekly Matomo count of two. Preview and save the client copy. Choose **Try a week with daily counts only** to produce a second report. The daily values look identical, but the second export leaves weekly unique visitors unavailable. Expand the two ledgers to see how the same daily totals can come from two or four distinct visitors.

For your own client, choose one site, segment, reporting time zone and matching week. Paste aggregate fields from its Matomo Visits Summary into the visitor box using the five headings shown there. A value of zero for the weekly metric is valid. The weekly API metric is `nb_uniq_visitors`; `sum_daily_nb_uniq_visitors` gives a sum of days. The example has no credentials, network dependency or visitor IDs to collect.

For a real report, provide one already-aggregated row for each location and creative in a single client account, week and currency. CTR uses the sums of clicks and impressions. Keep unique-user metrics out of these additive counts. The maker rejects mixed client accounts, weeks or currencies, repeated location/creative pairs and incomplete counts. Replacing the input clears the previously reviewed report.

[Choose how to deliver a weekly spreadsheet report](https://bulldo.gs/field-notes/email-weekly-google-sheets-report/?utm_source=github&utm_medium=example&utm_campaign=agency_client_report_v1).

The maker carries its MIT notice. The two input files are fictional.
