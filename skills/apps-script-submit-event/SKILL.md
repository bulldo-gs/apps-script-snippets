---
name: apps-script-submit-event
description: Diagnose a Google Apps Script form-submit handler when it expects e.response or e.namedValues, an editor run has no event argument, or a confirmation is missing. Uses local event-field names and invocation context.
---

# Diagnose a form-submit handler

Use evidence from one invocation. Ask how the handler was invoked and which top-level field **names** the maintainer observed. Field values, response contents, email addresses, trigger IDs and credentials are unnecessary. A property mentioned only in source code describes the handler’s expectation. Treat the observed event shape as unknown until there is execution evidence.

Run the bundled local Python 3 checker from this skill’s directory. Pass only observed field names. Choose `--event absent` only when the caller observed that the argument was absent. The defaults preserve unknowns.

```sh
python3 scripts/diagnose.py --run trigger --event present --fields response source triggerUid
python3 scripts/diagnose.py --run trigger --event present --fields namedValues range values
python3 scripts/diagnose.py --run editor --event absent
python3 scripts/diagnose.py --event present --fields range triggerUid
python3 scripts/diagnose.py --fields response namedValues
```

The first two examples match the Forms and response-spreadsheet submission contracts. The third describes a manual run. The last two are inconclusive. Both trigger sources can have a trigger ID. A range alone also occurs on spreadsheet edits. Test code can construct an event with any shape, so confirm the configured source and execution type before changing a handler.

If the user reports a missing confirmation, distinguish what the event shape establishes from what happened after submission. Check for an installed **On form submit** trigger on the intended source. Then check **Executions** for the relevant handler, time and status. A failed execution can identify the failing line. A completed handler still needs separate evidence of delivery. When there is no matching execution, leave the cause open.

[Google’s event-object reference](https://developers.google.com/apps-script/guides/triggers/events) · [Worked missing-trigger and failed-execution example](https://bulldo.gs/simple-vs-installable-triggers-apps-script/?via=skills_submit_event#missing-confirmation)
