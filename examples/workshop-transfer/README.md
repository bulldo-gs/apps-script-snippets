# Two door lists after a workshop transfer

Two people named Robin Vale booked December 12, 2026. Only the holder of order PRA31, position 1 asked to attend January 9, 2027. The organizer needs corrected door lists for both teams. All names and order references in this kit are fictional.

Open [the conference desk rehearsal](https://bulldo.gs/demos/speaker-voucher-review/?via=pretix_topic#workshop-transfer) for the full kit and the two printable checklists.

## When only one attendee gives a seat back

A separate practice order has three free seats. Two people have the same name. [Reconcile a single free seat cancellation](https://bulldo.gs/demos/speaker-voucher-review/?via=pretix_topic#one-free-seat) with the two exported door lists and an editable workbook. Try removing the other Robin to see why the headcount alone can pass the wrong list.

## Reconcile the change

1. Open door-check.xlsx in Excel or Calc, or import the workbook into a private Google Sheet. The Before Dec and Before Jan tabs show the dated check-in positions before the transfer. After Dec and After Jan show the corrected lists. Each tab contains one date’s list.
2. On Check, find PRA31 with position 1. Its December count falls from one to zero and its January count rises from zero to one. PRA42 has the same attendee name and stays on December 12. PRA53 keeps its January seat. Pending PRA64 appears on neither list.
3. To simulate a stale December list, add PRA31, 1, Robin Vale, 2026-12-12 to the next empty row of After Dec. The Check tab should show Hold for PRA31 and for the door check. Remove the added row to restore Ready. Substituting PRA31 for PRA42 in the December roster instead puts **both** positions on hold.
4. Give each door team only the sheet for its date. The two door-YYYY-MM-DD.pdf checklists reflect the corrected state. Before opening, retire stale paper copies and sync any offline check-in devices.

## How the roster was made

This exercise used an isolated pretix 2026.10.0 event series in test mode. We created two dates, a date-scoped check-in list for each, a quota for the admission product on each date, and four synthetic ticket positions. The transfer used pretix’s order change service on the selected position with an available seat on the destination date. Notifications were disabled. The order retained its paid test status and its $18 test price. No charge or message was sent.

The four CSVs are normalized snapshots of the positions in each native list. They contain only order code, position within that order, display name and date. They omit ticket secrets and contact details. An order code plus its position distinguishes these rows within this one organizer and series. A position number alone repeats across orders. Keep each source export scoped to the actual event, date and chosen check-in list settings.

This practice workbook checks the four known positions against the expected corrected lists. Its formulas read rows 2–101 on each of the four date tabs. An unexpected order, a row on the wrong date, or more than 100 order rows puts the door check on Hold. For a different event, adapt the date checks, control rows and range before use. Validate the real dated check-in list in pretix before sending it to the door.

[Organizer’s same-series transfer question](https://github.com/pretix/pretix/discussions/3998) · [Organizer’s single-date cancellation question](https://github.com/pretix/pretix/discussions/5980)

Original practice materials © bulldo.gs. MIT license included.
