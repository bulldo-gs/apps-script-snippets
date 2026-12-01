"""Describe a submit-event shape using field names and invocation context only."""
import argparse

FIELDS = ("response", "namedValues", "range", "values", "source", "triggerUid", "authMode")
SHEET_FIELDS = {"namedValues", "range", "values"}


def diagnose(run, event, fields):
    """Return the interpretation and a concrete next check."""
    if event == "absent" and fields:
        return "inconclusive", "The event was marked absent but fields were supplied. Recheck the same execution."
    if run == "editor":
        if event == "absent" and not fields:
            return "manual editor run", "Run from the editor supplies no submit event. Inspect an execution caused by an actual submission."
        return "inconclusive", "An editor invocation alone cannot establish a submission source. Check whether a caller supplied a test object."
    if "response" in fields and fields & SHEET_FIELDS:
        return "inconclusive", "Forms and spreadsheet markers were reported together. Check one invocation before selecting a handler."
    if "response" in fields:
        return "Forms submission shape", "Use the form response contract. Verify the installed source is the form and the event type is On form submit."
    if SHEET_FIELDS <= fields:
        return "spreadsheet submission shape", "Use the response sheet contract. Verify the installed source is the response spreadsheet and the event type is On form submit."
    return "inconclusive", "Check the execution type and trigger configuration. A missing log or shared field name cannot identify a submit event."


def main():
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("--run", choices=("editor", "trigger", "unknown"), default="unknown")
    parser.add_argument("--event", choices=("present", "absent", "unknown"), default="unknown")
    parser.add_argument("--fields", choices=FIELDS, nargs="+", default=())
    args = parser.parse_args()
    label, action = diagnose(args.run, args.event, set(args.fields))
    print(label)
    print(action)


if __name__ == "__main__":
    main()
