# Review overnight GTFS stop times in Go

A transit planner’s sheet shows the last stop at 00:10 after a 23:50 departure. Was the journey twenty minutes, or did a spreadsheet lose the service-day hour? Read the exported `stop_times.txt` before changing it. A confirmed `24:10:00` gives twenty minutes. An unconfirmed `00:10:00` produces a finding and leaves the duration unknown.

Install the Go library in a project (Go 1.22 or later):

```sh
go get github.com/bulldo-gs/apps-script-snippets/modules/gtfsclock@v0.1.0
```

Pass an open CSV file or a `strings.Reader` to `gtfsclock.Review`. Results are grouped by trip ID and ordered by numeric stop sequence. Inspect each trip’s findings before using its elapsed seconds. A verified zero is a duration. A nil duration means the elapsed time could not be established. The [runnable Go example](https://pkg.go.dev/github.com/bulldo-gs/apps-script-snippets/modules/gtfsclock#example-Review) compares two trips sharing a stop.

The reader accepts the named columns in any order, including quoted fields and a UTF-8 byte order mark. It checks ordinary fixed stops with explicit arrival and departure times. An intermediate stop with both clocks blank and `timepoint=0` is counted separately. A repeated stop sequence or a backward clock needs review. For a trip with fewer than two stops there is no journey duration. The elapsed time covers the first departure to the final arrival on the service-day schedule. Calendar selection, frequency expansion, booking windows, live running times and civil-clock conversion around daylight saving changes are outside this check.

[Download the fictional timetable, workbook and QGIS exercise](https://bulldo.gs/demos/gtfs-holiday-service/#overnight) · [GTFS stop times reference](https://gtfs.org/documentation/schedule/reference/#stop_timestxt)
