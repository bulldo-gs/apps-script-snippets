# Which glossary goes to the translation subcontractor?

Copper Desk calls a badge a **credencial**. Violet Desk calls the same object an **insignia**. Both clients and their house terminology are fictional. A single project containing both lists would show the translator two plausible choices. Give the supplier one project for the job.

| Supplier assignment | What to open | Expected suggestion for “badge” |
| --- | --- | --- |
| Copper Desk, trade desk | [Download Copper Desk’s project](https://github.com/bulldo-gs/apps-script-snippets/releases/download/omegat-client-glossaries-v1/copper-desk.zip) | credencial |
| Violet Desk, awards desk | [Download Violet Desk’s project](https://github.com/bulldo-gs/apps-script-snippets/releases/download/omegat-client-glossaries-v1/violet-desk.zip) | insignia |

## Try it as the supplier

1. Unzip one assignment into its own directory. In OmegaT choose **Project → Open** and select the folder containing `omegat.project`.
2. Activate “Check the badge.” Read the **Glossaries** pane and enter the translation using this client’s approved word. A glossary offers suggestions. The translator still decides what goes into the target.
3. In the Copper assignment, activate “Open the tray.” Choose **Edit → Create Glossary Entry** (Ctrl+Shift+G on Linux). Enter **tray**, **bandeja**, and your note. Save the entry into the project’s writable glossary. The supplied reference file is `glossary/approved.txt`.
4. Confirm the translation, save the project and choose **Project → Create Translated Files**. Open `target/desk.txt`. Close and reopen the project to check the new glossary entry. Open the **separate** Violet assignment to see whether it received Copper’s new term.

On OmegaT 6.1.1 for Linux, Copper displayed *credencial* and Violet displayed *insignia*. After the Copper edit, its Glossaries pane showed *tray = bandeja*. Violet offered no glossary suggestion for *tray*. Each generated target contained the correct client’s word on the first line.

## Prepare a supplier copy from Google Sheets

The [fictional master register](agency-terms.csv) belongs at the agency. Import it into Google Sheets, keep the four headers and make a copy for practice. For example, change just Copper’s Spanish term to **pase**. Download the current sheet as CSV and run this [local packager](package_glossary.py) using Python 3.

```sh
python3 package_glossary.py agency-terms.csv copper-desk copper-revision.zip
```

The packager reads only rows with the exact client ID and writes a **new** ZIP. Each approved row must have one source and one target, with no tab or line break inside a field. An unknown client, conflicting source term or existing output filename stops the export. The package contains the short practice text, the selected glossary, the project configuration and empty working folders. Open the ZIP and inspect the selected terms and notes before sharing. Share only that client’s ZIP. To use the glossary in an existing project, extract its `glossary/approved.txt` into the intended project’s glossary directory under a fresh filename.

[OmegaT glossary formats and client reference folders](https://omegat.sourceforge.io/manual-latest/en/chapter.appendices.html)
