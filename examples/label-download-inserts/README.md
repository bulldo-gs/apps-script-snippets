# Reprint one cassette insert

A label packing three copies of *Harbor After Dark* spots an ink smear on cassette C-02. The print shop needs that copy’s original download code and a replacement sheet containing exactly one card. All five codes in this exercise are fictional and cannot be redeemed.

Open [the print-shop exercise](https://bulldo.gs/demos/label-download-inserts/?via=music_business) to download the full kit. Compare first-run.pdf and replacement-C-02.pdf. Both use US Letter. Each outlined card is 3.6 × 2 inches at 100% print scale. Unused cells are empty.

## Try the three-card run

Extract the kit to a private folder. Open stock.xlsx in Calc, Excel or Google Sheets. Each row binds a permanent copy ID to one code. C-04 has shipped and C-05 has already been redeemed. The included UTF-8 stock.csv matches the worksheet. To try your own fictional changes, export only the Stock tab as a UTF-8 CSV with the four original column headings. Keep IDs and codes as plain text.

Open print-master.fodt in LibreOffice Writer to edit the label name or typography. Keep the six cells of the Inserts table, the three unbroken placeholders in each cell, and the Flat XML ODF Text Document format when saving. Preview the finished layout at actual size after any change.

From this folder, run the following using Python 3. The library ships with Python. Each command uses the same local ledger.

~~~sh
python3 print_run.py practice.sqlite init stock.csv
python3 print_run.py practice.sqlite prepare first initial print-master.fodt C-01 C-02 C-03
python3 print_run.py practice.sqlite export initial first-proof.fodt
~~~

Open first-proof.fodt in Writer and choose File → Export As → Export as PDF. Check three different serials against the worksheet. A run reserves its IDs when prepared. Trying to prepare them again will report a hold.

## Replace the smeared card

In this exercise C-02 was at the packing bench the entire time. The printer saw the original destroyed before anyone received or photographed the code. Only then record that fact and prepare its replacement.

~~~sh
python3 print_run.py practice.sqlite mark initial C-02 destroyed_unissued
python3 print_run.py practice.sqlite prepare replacement correction print-master.fodt C-02
python3 print_run.py practice.sqlite export correction correction-proof.fodt
python3 print_run.py practice.sqlite history audit.csv
~~~

Open correction-proof.fodt in Writer. It should contain exactly one card, C-02 with DEMO-02-VOID. C-01 and C-03 remain reserved. Inspect audit.csv to trace C-02 from the first job through destruction to the correction. A repeated export retrieves the original saved paperwork. Confirm the physical print count before printing any exported file.

If a card has shipped, mark its current job and serial as shipped. For a missing card, use unaccounted. Both block replacement. Redeemed stock is also ineligible. Sorting the source spreadsheet never changes the ledger’s stored copy-to-code mapping. Keep one private ledger and its backup for each stock pool. Restrict access to the ledger, stock and print proofs, all of which can contain codes. The local exercise cannot inspect a physical press, independently verify destruction, or read redemption status from a music platform.

Original practice files and software © bulldo.gs. MIT license included.

## Prepare an unreleased two-disc recording

If the label owns the master recordings but the release has no catalog entry, start with the studio’s handoff sheet. In the [offline disc-number rehearsal](https://bulldo.gs/demos/picard-edition-check/?via=music_business_label#private-disc-tags), both discs open with a track called “Return.” Picard initially guessed the second file was track 2. Load the three original practice FLACs, preview the filename pattern and check the two accepted disc numbers after saving. Keep the file with the incomplete name on hold until the label confirms it.
