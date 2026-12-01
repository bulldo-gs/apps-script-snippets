/** @OnlyCurrentDoc */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Songbook').addItem('Number song files…', 'openSongbook').addToUi();
}

function openSongbook() {
  const panel = HtmlService.createHtmlOutputFromFile('Songbook').setWidth(640).setHeight(560);
  SpreadsheetApp.getUi().showModalDialog(panel, 'Number song files');
}

function readSongbookSelection() {
  const selection = SpreadsheetApp.getActiveRange();
  if (!selection || selection.getNumColumns() !== 3) {
    throw new Error('Select three columns with their header: file, songbook, entry.');
  }
  return selection.getDisplayValues();
}
