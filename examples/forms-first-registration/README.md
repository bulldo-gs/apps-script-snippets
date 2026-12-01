# Record a new Google Forms registration once

Use this Forms-bound example when a registrant can edit an answer and your coordinator workflow should act once per registration. It records the first appearance of each response in Script Properties. It does not send email.

| What the participant did | What the installed trigger received in our private rehearsal | Recorder result |
| --- | --- | --- |
| Submitted a new registration | First response ID, original answers | `true` |
| Corrected it using **Edit your response** | Same response ID, corrected answers | `false` |
| Opened the ordinary form and submitted the same corrected answers again | Second response ID, identical answers | `true` |

Google Forms kept two responses. The first retained its correction. An answer or email address can repeat across separate registrations.

## Try it

1. In a small practice form, allow response editing and temporarily close it to responses. Open its Apps Script editor and add [Code.gs](Code.gs).
2. Run `initializeRegistrationLedger()` once. This marks existing responses as already seen, so their next edit is recognized. Keep this project attached to this form.
3. In **Triggers → Add Trigger**, select `recordNewRegistration`, **From form** and **On form submit**. Install one trigger, then reopen the form. The handler needs the Forms event object when it runs.
4. Try the three participant actions above with a made-up answer. **Executions** shows the trigger runs. In **Project Settings → Script Properties**, the number of keys beginning with `registration:` should rise by two. The keys hold hashes of response IDs. No answers or edit links go into the ledger.

The script lock serializes the check and the write if two triggers run together. Keep the ledger while edits remain possible. Clearing it makes the next sighting of an old ID look new. Script Properties has a storage quota, so size the ledger before extending this small-form example to a long-running registration system.

If you connect the result to an email workflow, track delivery separately. A `true` result records a registration and an email can still fail afterward. An edit link gives its holder access to the response; leave it out of logs and analytics.

[Respondent confirmation guide](https://bulldo.gs/email-the-respondent-after-form-submission-in-google-forms/?via=registration_example#registration-edits) · [Google Forms response ID](https://developers.google.com/apps-script/reference/forms/form-response#getId()) · [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas)
