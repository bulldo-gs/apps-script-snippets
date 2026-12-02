# One survey line per trip in QGIS

A single time-ordered line jumps between two fictional survey legs. The model makes a separate open line for each trip and holds questionable rows for review. All coordinates are invented for this exercise. Use QGIS Desktop with its built-in Processing plugin. Tested with QGIS 3.40.15.

## Install the model in the QGIS Processing Toolbox

In QGIS 3.40, install **QGIS Resource Sharing** from the regular QGIS plugin manager. Open Resource Sharing and choose **Settings → Add repository**. Enter a name such as *bulldo.gs field survey* and paste the public source URL.

```text
https://github.com/bulldo-gs/apps-script-snippets.git
```

Choose **All collections → Separate survey legs → Install**. Search for **Separate survey legs** in the Processing Toolbox and use the `waypoints.csv` in this folder as the input table. The expected outputs are two trip lines (Ash and Birch), six accepted points and seven rows for review. To remove the installed model, use **Installed collections → Separate survey legs → Uninstall**.

Tested with Resource Sharing 1.2.0 in a clean QGIS 3.40.15 profile. A second installation over the first requests a `master` branch that the plugin cannot fetch. For a later model revision, use the individual [model file](separate-survey-legs.model3) with the Model Designer's **Open Model** command. The [field workshop](https://bulldo.gs/demos/umap-public-markers/#survey-legs) includes the practice workbook and printable check.

## Run the rehearsal

1. Extract all the files. In QGIS, drag `waypoints.csv` from the Browser panel into the Layers panel as an **attribute table**. You can also use Add Delimited Text Layer and select **No geometry**. Load all thirteen rows, including the observation with a blank longitude.
2. Open Processing → Graphical Modeler. Choose Model → Open Model, select `separate-survey-legs.model3`, and click Run Model. Choose the waypoint table. Keep the temporary results or select separate GeoPackage destinations for **Trip lines**, **Accepted points** and **Review rows**.
3. Open the resulting attribute tables. Six accepted points form two three-vertex lines. Ash follows A1 → A2 → A3 and Birch follows B1 → B2 → B3. Both use numeric steps 1, 2, 10. The timestamps alternate between trips. Use the print proof to compare line shapes.
4. To reproduce the erroneous line, open **Points to path** in the Processing Toolbox. Select **Accepted points** and choose `seen_utc` for the order. Leave the path group empty. The six points form A1 → B1 → A2 → B2 → A3 → B3. Repeat with `trip_id` for the group and `to_int("order_no")` for the order to recover both survey legs.

## What to repair before drawing

| Rows | Decision |
| --- | --- |
| C1, C2, C3 | Two Cedar observations share step 2. Review all three. |
| D1 | Dune has one observation. A line needs at least two. |
| E1, E2 | Echo has a missing longitude. Review both observations. |
| X1 | Recover the missing trip ID before assigning this observation. |

Trip IDs are case-sensitive and surrounding spaces are trimmed. Supply a different ID for each separate outing, even when the team or vessel is the same. A step is a positive whole number up to 2147483647. Within a trip, `01` and `1` are duplicates. Gaps are permitted. Enter decimal degrees in WGS 84 with longitude first, using a period as the decimal mark. The model accepts signed decimal coordinates within geographic bounds. It preserves the original coordinate text in the review table. The observation timestamp is for reference and the ungrouped control. The workflow does not infer a trip, check GPS accuracy, interpolate missing observations, or resolve crossings of the antimeridian.

## Start from a Sheet

Open `survey-rehearsal.xlsx` in Google Sheets. On **Waypoints**, change an input or reorder the rows, then download just that tab as CSV. To try your own Sheet with extra or rearranged columns, paste `waypoint-table.gs` into Extensions → Apps Script, save, then use `=WAYPOINT_TABLE(Waypoints!A1:H14)` in a new tab. Adjust the range to fit your table. It selects the six required headers in order, preserves incomplete observations, and omits completely blank rows. Export that result tab as CSV and run the QGIS model. Do not publish real movements for this exercise.

[QGIS Points to path reference](https://docs.qgis.org/3.44/en/docs/user_manual/processing_algs/qgis/vectorcreation.html#points-to-path) · [bulldo.gs map workbench](https://bulldo.gs/demos/umap-public-markers/#survey-legs).

Original model, fixtures, print proof and script © 2026 bulldo.gs. MIT license in `LICENSE`.

## Before you draw the trip lines

[Check two valid coordinates against the survey area](https://bulldo.gs/demos/umap-public-markers/#survey-area). Swapping X and Y keeps the point count at two while moving both outside the practice area. The second Resource Sharing collection is **Review survey points against an area**. Use the workbook, two-point CSV and boundary polygon to distinguish a swapped pair from a legitimate offsite stop.

## GPX-Aufzeichnungen mit Unterbrechung

[Die Lücke im GPX-Track prüfen](https://bulldo.gs/demos/umap-public-markers/?via=qgis_trackluecke#gpx-trackluecke). Vier Messpunkte können einen Track mit zwei getrennten Abschnitten bilden. Öffne die beiden Exporte im Feldeditor und vergleiche die aufgezeichnete Strecke mit der künstlichen Verbindung.

## Before a waypoint reaches the map

Two fictional districts both contain a town called Springbank. Give the field team a place picker with stable codes before joining their records to a map. The [district survey exercise and editable XLSForm](https://bulldo.gs/demos/umap-public-markers/?via=qgis_field_training#district-towns) lets a trainer switch districts, read both native ODK instance values, and download the teaching files.
