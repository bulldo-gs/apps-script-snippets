# Map stops on one GTFS service day

Install **Transit service-day stops** using the QGIS Resource Sharing plugin, then search the Processing Toolbox for **Map stops on one GTFS service day**. Choose a small fixed-schedule GTFS ZIP and one date. Each result keeps the trip, service, stop sequence, time string and elapsed minutes. A backward or missing time marks that trip for review. The tool never repairs a clock from its label.

[Download the fictional feeds and editable worksheet](https://bulldo.gs/demos/gtfs-holiday-service/#overnight). On 20261204, NIGHT-7 reaches Practice Bridge at 24:10, twenty minutes after leaving. On 20261205, EARLY-2 departs the same stop at 00:10. A second feed deliberately leaves the first trip's time unconfirmed.

If your timetable comes from a spreadsheet export, [review its stop times directly in Go](../../modules/gtfsclock/). The same 23:50 departure and confirmed 24:10 arrival yield twenty minutes. An unconfirmed 00:10 arrival stays flagged for the planner.
