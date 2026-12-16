// Paste into Extensions > Apps Script in a blank Google Sheet. No Salesforce access needed.
// Run publishCampaignSample, then tryMissingCampaignPage or tryRepeatedCampaignPage.
// Each successful run creates a new tab. An incomplete query leaves every existing tab alone.
function publishCampaignSample() {
  rehearseCampaignQuery_('complete');
}

function tryMissingCampaignPage() {
  rehearseCampaignQuery_('missing');
}

function tryRepeatedCampaignPage() {
  rehearseCampaignQuery_('repeated');
}

function rehearseCampaignQuery_(scenario) {
  const next = '/services/data/v60.0/query/demo-2';
  const first = { totalSize: 3, done: false, nextRecordsUrl: next, records: [
    { Id: 'DEMO-01', Name: 'Renewals', NumberOfResponses: 8 },
    { Id: 'DEMO-02', Name: 'Workshop', NumberOfResponses: 0 }
  ] };
  const last = { totalSize: 3, done: true, records: [
    { Id: 'DEMO-03', Name: 'Partner event', NumberOfResponses: null }
  ] };
  const records = collectCampaignRows_(first, function (url) {
    if (url !== next || scenario === 'missing') throw new Error('Missing continuation page. Previous report preserved.');
    return scenario === 'repeated' ? Object.assign({}, last, {done: false, nextRecordsUrl: next}) : last;
  });
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const rows = [['Campaign ID', 'Campaign', 'Responses']].concat(records);
  const sheet = book.insertSheet();
  sheet.getRange(1, 1, rows.length, 3).setValues(rows);
  book.toast(records.length + ' campaigns in ' + sheet.getName());
}

// Collect the terminal page too. Validate all pages before asking Sheets for a new tab.
function collectCampaignRows_(first, readNext) {
  const expected = first.totalSize;
  if (!Number.isSafeInteger(expected) || expected < 0) throw new Error('Invalid totalSize.');
  const seenUrls = new Set();
  const seenIds = new Set();
  const rows = [];
  let page = first;
  while (true) {
    if (!page || page.totalSize !== expected || typeof page.done !== 'boolean' || !Array.isArray(page.records)) {
      throw new Error('Invalid query page.');
    }
    for (const record of page.records) {
      if (!record || typeof record.Id !== 'string' || !record.Id || seenIds.has(record.Id)) {
        throw new Error('Missing or repeated campaign ID.');
      }
      seenIds.add(record.Id);
      // Treat text that starts with an equals sign as sheet text, never as a formula.
      const literal = value => typeof value === 'string' && value.startsWith('=') ? "'" + value : value;
      rows.push([literal(record.Id), literal(record.Name ?? ''), literal(record.NumberOfResponses ?? '')]);
    }
    if (page.done) {
      if (page.nextRecordsUrl || rows.length !== expected) throw new Error('Incomplete campaign count.');
      return rows;
    }
    const url = page.nextRecordsUrl;
    if (typeof url !== 'string' || !url || seenUrls.has(url)) throw new Error('Missing or repeated continuation. Previous report preserved.');
    if (!page.records.length || rows.length >= expected) throw new Error('Page and totalSize disagree.');
    seenUrls.add(url);
    page = readNext(url);
  }
}
