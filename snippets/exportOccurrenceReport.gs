// In a spreadsheet's Apps Script editor, add Calendar API v3 under Services.
// Set the calendar ID and reporting window. Calendar is read-only in this report.
function exportOccurrenceReport() {
  const calendarId = 'PASTE_CALENDAR_ID';
  const from = '2027-01-05T09:00:00Z';
  const until = '2027-01-07T13:00:00Z';
  if (calendarId === 'PASTE_CALENDAR_ID') throw new Error('Enter a calendar ID first.');
  const values = occurrenceReportRows(calendarId, from, until);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet();
  sheet.getRange(1, 1, values.length, values[0].length).setValues(values);
  return sheet.getName();
}

function occurrenceReportRows(calendarId, from, until) {
  const rows = [['Occurrence ID', 'Series ID', 'Original start', 'Current start', 'Current end', 'Title']];
  let pageToken;
  do {
    const options = { timeMin: from, timeMax: until, singleEvents: true, orderBy: 'startTime' };
    if (pageToken) options.pageToken = pageToken;
    const page = Calendar.Events.list(calendarId, options);
    for (const event of page.items || []) {
      const when = field => field ? (field.dateTime || field.date || '') : '';
      const title = event.summary || '';
      rows.push([event.id, event.recurringEventId || '', when(event.originalStartTime),
        when(event.start), when(event.end), title.startsWith('=') ? "'" + title : title]);
    }
    pageToken = page.nextPageToken;
  } while (pageToken);
  return rows;
}
