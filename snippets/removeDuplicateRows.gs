// Walkthrough: https://bulldo.gs/remove-duplicate-rows-in-google-sheets/
/** @OnlyCurrentDoc */
function removeDuplicateRows() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const source = book.getSheetByName('Data');
  if (!source) throw new Error('Name your source tab Data or edit the source name in the script.');
  if (book.getSheetByName('Dedup review')) {
    throw new Error('A Dedup review tab already exists. Rename or discard it before making a new review.');
  }
  const lastRow = source.getLastRow();
  if (lastRow < 3) throw new Error('Add a header and at least two data rows to compare.');

  const review = book.insertSheet('Dedup review', {template: source});
  const rows = review.getRange(2, 1, lastRow - 1, source.getLastColumn());
  const kept = rows.removeDuplicates().getNumRows();
  console.log('Dedup review: kept %s of %s data rows.', kept, lastRow - 1);
}
