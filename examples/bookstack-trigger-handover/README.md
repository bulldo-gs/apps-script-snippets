# Workspace trigger handover

This is an editable BookStack book for a service desk taking over a scheduled Google Apps Script job. It keeps the next normal business result, the cutover decision and the people responsible in the client's own wiki.

1. [Download the portable ZIP](https://github.com/bulldo-gs/apps-script-snippets/releases/download/bookstack-trigger-handover-v1/trigger-handover-bookstack.zip).
2. In BookStack 24.12 or later, open **Books → Import**, select the ZIP, review the three pages and choose **Run Import**. Your role needs permission to import content.
3. Rename the book for the client. Edit **Job record**, follow its link to **Cutover log**, and record the scheduled rehearsal, next normal result and stop decision. Each installer checks their own triggers in Google Apps Script.
4. To hand the completed book to the client's service desk, export the book as **Portable ZIP** and import it inside their wiki. The internal links follow the imported pages. Start the next client from the original blank download.

The MIT notice on the **Reuse notice** page covers these original templates. Keep that page when distributing a copy. To build a portable ZIP from your edited source, place only `data.json` at the archive root. Running `zip trigger-handover-bookstack.zip data.json` in this directory creates it.

[Field guide and worked example](https://bulldo.gs/demos/trigger-handover/) · [BookStack import documentation](https://www.bookstackapp.com/docs/user/export-import/) · [Google's installable trigger guide](https://developers.google.com/apps-script/guides/triggers/installable)
