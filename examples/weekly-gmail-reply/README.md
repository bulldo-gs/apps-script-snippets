# Give Gmail a weekly Thursday-to-Monday reply

You work Monday through Wednesday. A message received on Thursday should explain when you return. On Monday at 08:59 you are still away; at 09:00 you are back. This example schedules one bounded interval in Gmail and prepares the next one after you return.

**For a one-time holiday**, open Gmail → Settings → See all settings → General → Vacation responder. Pick the dates and save. The built-in date range covers the whole last day. Google describes receiving limits for repeat senders and exclusions such as mailing lists and spam. [Gmail Help](https://support.google.com/mail/answer/25922)

## Predict a week before enabling anything

These examples use Toronto local time. Gmail receives two absolute timestamps. The last full day away is Sunday. The API end is the actual Monday return.

| First day away at 00:00 | Last full day away | Return at 09:00 | Elapsed |
| --- | --- | --- | ---: |
| Thu Dec 3, 2026 | Sun Dec 6 | Mon Dec 7 at 14:00 UTC | 105 hours |
| Thu Mar 11, 2027 | Sun Mar 14 | Mon Mar 15 at 13:00 UTC | 104 hours |
| Thu Oct 29, 2026 | Sun Nov 1 | Mon Nov 2 at 14:00 UTC | 106 hours |

The March clock change takes one hour out of the interval. November adds an hour. Both endpoints are resolved on their own local calendar dates. The checker stops if a boundary is ambiguous or does not exist in the chosen zone. Gmail documents a start strictly after its timestamp and an end strictly before its timestamp. The sample submits the millisecond immediately preceding Thursday midnight as the start, and Monday 09:00 exactly as the end. [VacationSettings fields](https://developers.google.com/workspace/gmail/api/reference/rest/v1/VacationSettings)

## Try the preview

1. Create a standalone Apps Script project in the account that will own the schedule. Set the project timezone to your working timezone. The sample manifest uses `America/Toronto`. Confirm the displayed zone in the preview; the script reads the project timezone.
2. Copy [WeeklyReply.gs](WeeklyReply.gs) into the editor and save it. Under Project Settings, show the manifest file. In a **new** project copy [appsscript.json](appsscript.json), setting your timezone there. It enables the Gmail v1 advanced service with the settings-basic scope. With a standard Google Cloud project also enable the Gmail API in that project. [Advanced Google services](https://developers.google.com/apps-script/guides/services/advanced)
3. Run `previewWeeklyReply()`. In the execution log check the Thursday, Sunday, Monday return and timezone. The preview computes dates locally and makes no Gmail request. Change the subject and plain-text reply in the source before opting in.

## Put your reviewed schedule into Gmail

Run `startWeeklyReply()` from the owning account when ready to apply the interval. Then add one time-driven trigger in the Apps Script editor for `refreshWeeklyReply`, once per hour. Gmail enforces the saved end even if the Monday trigger runs late. A missed refresh can leave a later week unscheduled. The example reads the current vacation setting on each refresh and writes when a new interval is due. The clock trigger can run at any point in its hour.

**Recipients.** The example enables contacts-only by default. Set `REPLY_DOMAIN_ONLY` to true only on a Google Workspace account if the reply must also stay inside the domain. It preserves any stricter contacts or domain restriction already set on the eligible empty baseline. It never reads a thread, scans new mail or sends individual messages. [Settings update and scope](https://developers.google.com/workspace/gmail/api/reference/rest/v1/users.settings/updateVacation)

**Manual holidays.** Gmail has one vacation setting for this account. A current, future or saved manual vacation is left in place, including a disabled draft. During operation a change to the observed message, dates, recipient restrictions or enabled flag pauses automation. Before entering a manual holiday, run `pauseWeeklyReply()` and then edit Gmail. Pausing stops future automation; Gmail continues observing the window already saved until it ends or you change it in Gmail. Remove the refresh trigger if you no longer want the schedule.

After a manual holiday, check the actual responder in Gmail. Keep any message or dates you want to reuse. When the setting is empty and off, explicitly run `startWeeklyReply()` to resume. An unchanged script-owned setting can also resume. If an update is uncertain or Gmail returns a different representation, the script requests review instead of replacing an unfamiliar response. Gmail can sanitize HTML; this example writes plain text and treats unexpected HTML as a difference. The per-user lock serializes this project’s triggers. Google documents an unconditional settings update; two different projects or someone editing Gmail between the last read and write can still race. Use one project for this mailbox and pause it before manual edits.

## Reproduce the checks

With Node.js installed, run `node --test test.cjs` from this folder. Tests use the published script, a simulated settings store and an IANA timezone formatter. They cover the two clock changes, the exact Monday boundary, preserved manual drafts and holidays, restrictions, paused triggers, response uncertainty, changed HTML and the copy-and-trigger sequence. No real Gmail setting was changed and no emails were sent during verification.
