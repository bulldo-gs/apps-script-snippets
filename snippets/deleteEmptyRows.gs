// Walkthrough: https://bulldo.gs/delete-empty-rows-in-google-sheets/
// Try previewEmptyRows first, on a copy of a plain data tab with a header.
function previewEmptyRows() {
  return scanEmptyRows_(false);
}

function deleteEmptyRows() {
  return scanEmptyRows_(true);
}

function scanEmptyRows_(remove) {
  var sheet = SpreadsheetApp.getActiveSheet();
  var width = sheet.getMaxColumns();
  var rows = [];
  for (var row = sheet.getLastRow(); row >= 2; row--) {
    var cells = sheet.getRange(row, 1, 1, width);
    if (!cells.isBlank() || cells.isPartOfMerge()) continue;
    if (cells.getFormulas()[0].some(function(formula) { return formula !== ''; })) continue;
    if (cells.getNotes()[0].some(function(note) { return note !== ''; })) continue;
    rows.push(row);
    if (remove) sheet.deleteRow(row);
  }
  rows.reverse();
  console.log((remove ? 'Deleted' : 'Would delete') + ' rows in ' +
    sheet.getName() + ': ' + (rows.join(', ') || 'none'));
  return rows;
}
