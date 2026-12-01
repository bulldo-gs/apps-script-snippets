# Locate the hand-fitted resistor in a KiCad bill of materials

R1 and R2 both use 10k resistors. Buy both, send R1 to the assembly vendor and fit R2 at the bench. Leave the third 10k footprint, R3, empty.

[Open the shop exercise and download its complete practice files](https://bulldo.gs/demos/receiving-check/?via=interactive_html_bom#bench-assembly). The ZIP includes the original board, a second assembly choice, the offline interactive BOM, three purchasing and assembly CSVs, and an editable audit workbook.

To try the board from this source directory, download the raw **bench-assembly.html** file and open it locally. In **Ref lookup**, enter **R2**. Select the row to highlight the footprint, then tick **Hand fitted**. The browser remembers the checkbox for that file. Open **bench-light.kicad_pcb** in KiCad to inspect the source.

The native position export has two rows: D1 and R1. To recreate the four buy lines, two vendor BOM lines and two hand-solder lines, use Python 3 with openpyxl and run:

```sh
python make_lists.py assembly-plan.csv vendor-position.csv new-lists
```

The layout is a fictional assembly exercise with five footprints and no routed circuit. The interactive file was produced with [InteractiveHtmlBom](https://github.com/openscopeproject/InteractiveHtmlBom). Its MIT notice is included.

## Match a connector to the coordinator’s register

For a separate orientation check, [compare the coordinator’s four-row pin map with the rotated PCB](https://bulldo.gs/demos/receiving-check/?utm_source=github&utm_medium=workshop&utm_campaign=pcm-pin-map#connector-pin-map). Use the pad ID to look up its signal after a 180° turn. The same exercise includes an installable fictional footprint in the bulldo.gs KiCad training repository.
