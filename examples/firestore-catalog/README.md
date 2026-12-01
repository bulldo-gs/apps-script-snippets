# Try a Google Sheets catalog import in the Firestore emulator

A sheet maintainer gives an app developer three items to load. One SKU is the text `0007`, one item is inactive, and one has zero stock. Rehearse the first load and find out what happens if the next delivery contains both a new SKU and an existing one.

## Get a request from Google Sheets

1. Open a blank, private Google Sheet. Select column A and choose **Format → Number → Plain text** before pasting. Paste the contents of `catalog.tsv` into A1. Confirm A2 shows `0007`. Type `Request` in E1.
2. Open **Extensions → Apps Script**, replace the contents of the default script with `catalog.gs`, save, and return to the sheet. In E2 enter `=FIRESTORE_CATALOG(A2:D4)`. The custom function reads only the cells in its argument. It produces JSON in the cell and makes zero network calls.
3. Choose **File → Download → Comma-separated values (.csv)** for this tab. In the kit directory run the following command, replacing the input filename with your download.

```sh
python3 extract-request.py sheet.csv request.json
```

Each request names the fixed demo project and includes a create-only precondition on every document. The function accepts up to 20 rows. A numeric SKU, repeated SKU, negative or fractional stock, or text in the TRUE/FALSE column produces a cell error. It cannot restore leading zeros that were already discarded.

## Observe the emulator

Use Node.js 22 or newer, Java 21 and an installed Firebase CLI. From this directory run the following command. The CLI downloads the emulator on its first run. The configuration binds to the computer's loopback address on port 18736.

```sh
firebase emulators:exec --only firestore --project demo-sheet-catalog "node rehearsal.mjs request.json"
```

To try just the synthetic example before opening Sheets, leave `request.json` out of that command. The runner checks that the catalog in this demo database starts empty. It refuses an occupied catalog. Its only network destination is the local emulator. No service-account key or hosted Firebase project is needed.

| Attempt | Expected result | Check on the documents |
| --- | --- | --- |
| Create the initial three rows | HTTP 200 | The document name ends in `0007`, the notebook has integer stock 0, and the pencil has Boolean active false. |
| Send the same three rows again | HTTP 409, `ALREADY_EXISTS` | The original entries remain. |
| Create `NEW-1` followed by an attempted replacement of `0007` in the same request | HTTP 409, `ALREADY_EXISTS` | A fresh read finds no `NEW-1`. The notebook still has stock 0. |

Firestore's commit endpoint applies all the writes atomically. The create-only precondition makes a collision reject the complete request. The runner reports the three stored records and exits. This exercise covers input shape and the first-load conflict policy. A production synchronization service would also need a policy for edits and deletions, authorization and a deployment design.

Google documents [the local demo project](https://firebase.google.com/docs/emulator-suite/connect_firestore), [atomic commits](https://firebase.google.com/docs/firestore/reference/rest/v1/projects.databases.documents/commit) and [write preconditions](https://firebase.google.com/docs/firestore/reference/rest/v1/Precondition).
