# Reuse approved workshop sentences in OmegaT · Reutiliza frases aprobadas en OmegaT

A remembered translation kept **dos** after the new English instruction changed *two* to *three*. Open this English → Spanish practice project and decide what to keep, correct or translate yourself.

Una memoria de traducción conserva frases completas. En este ejercicio, la sugerencia conserva **dos** aunque el original nuevo diga *three*. Tu tarea es entregar instrucciones para **tres** tarjetas.

[Download the complete practice kit / Descargar el ejercicio (.zip)](https://github.com/bulldo-gs/apps-script-snippets/releases/download/omegat-workshop-v1/omegat-workshop-en-es.zip)

## Give the subcontractor one client’s terminology

[Open the two fictional client glossaries](glossaries/) to see why an English badge becomes *credencial* for one client and *insignia* for the other. Export a single supplier copy from the agency register.

## Estimate the translator’s fee

A second front-desk instruction repeats five words. [Compare two quotes for the same source](quote/) in OmegaT and an editable spreadsheet. Change the color of one envelope to see which price changes.

## Open the exercise

1. Extract the ZIP. In OmegaT choose **Project → Open** and select the **reedbank-workshop** folder containing `omegat.project`. Close the Source Files panel to see the Editor and Fuzzy Matches.
2. The first sentence matches an approved English sentence exactly. Inspect its Spanish suggestion, choose **Edit → Replace With Match** (Ctrl+R on Linux), then commit the segment with Enter.
3. In the second instruction, compare **three** on the left with **two** in the reference. Insert the suggestion, correct **dos** to **tres**, and commit the corrected sentence.
4. The projector instruction has no approved equivalent. Ignore the unrelated matches and supply the translation yourself.
5. Choose **Project → Create Translated Files**. Open `reedbank-workshop/target/workshop.txt`. Compare all three sentences with `answer-key/workshop.es.txt`. The answer key is outside the active translation memory.

**En español.** Descomprime el ZIP y abre la carpeta `reedbank-workshop` desde el menú Proyecto. Compara el original con la sugerencia en Coincidencias parciales. En el segundo segmento, cambia *dos* por *tres*. Traduce la frase del proyector por separado. Genera los archivos traducidos desde el menú Proyecto y abre `target/workshop.txt` para comprobar el resultado.

## Change the approved pairs

Open `approved-pairs.xlsx` in Google Sheets or Calc. Keep one complete English sentence and its approved Spanish translation per row. Download the **Approved pairs** sheet as UTF-8 CSV. A ready-made `approved-pairs.csv` is included.

With Python 3.9 or later, run this from the extracted kit folder. The converter uses the Python standard library and reads only your selected local CSV.

```sh
python3 pairs_to_tmx.py approved-pairs.csv reedbank-workshop/tm/approved.tmx
```

Reload the project using **Project → Reload**. The reference file belongs directly in `tm/`. A glossary holds terms and does a different job. Reuse the TMX in a second local EN → ES project's `tm/` folder to try your updated sentence pairs.

## What the translator saw

In OmegaT 6.1.1 on Linux, the exact envelope instruction showed **100/100/100% Reference TM**. “Place three blue cards beside the tray.” showed **83/85/92% Reference TM** for “Place two blue cards beside the tray.” Its Spanish suggestion still contained *dos*. The projector instruction showed low-scoring suggestions for other sentences. None translated that instruction. After the human correction, the generated file read “Coloca tres tarjetas azules junto a la bandeja.”

These are the displayed ratings for this fixture in this build. The translator confirms the instruction, including the quantity, before committing it.

[OmegaT’s project folder and external memory documentation](https://omegat.sourceforge.io/manual-latest/en/chapter.project.folder.html)

The original bilingual data, practice project, worksheet and answer key are dedicated to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The converter is covered by the repository’s MIT license. This kit contains no client translations.
