/** Close the explicit month in Live scores!A:C. Bind this to your reporting sheet. */
function closeScoreMonth() {
  const book = SpreadsheetApp.getActive();
  const lock = LockService.getDocumentLock();
  lock.waitLock(10000);
  try {
    const live = book.getSheetByName('Live scores');
    if (!live || live.getLastRow() < 2) throw new Error('Live scores needs a header and data');
    const source = live.getRange(1, 1, live.getLastRow(), 3).getValues();
    if (JSON.stringify(source.shift()) !== JSON.stringify(['Month', 'Account ID', 'Score'])) {
      throw new Error('Expected Month, Account ID, Score in A1:C1');
    }
    const headers = ['Month', 'Account ID', 'Score', 'Prior score', 'Point change', 'Relative change', 'Comparison'];
    let history = book.getSheetByName('Closed scores');
    const height = history ? history.getLastRow() : 0;
    const saved = height ? history.getRange(1, 1, height, 7).getValues() : [];
    if (height && JSON.stringify(saved.shift()) !== JSON.stringify(headers)) throw new Error('Unrecognized archive header');
    const additions = planScoreClose(source, saved);
    if (!additions.length) { book.toast('Already closed. The archive was preserved.'); return; }
    if (!history) history = book.insertSheet('Closed scores');
    const output = height ? additions : [headers, ...additions];
    const start = height + 1;
    history.getRange(start, 1, output.length, 2).setNumberFormat('@');
    history.getRange(start, 6, output.length, 1).setNumberFormat('0.0%');
    history.getRange(start, 1, output.length, 7).setValues(output);
    SpreadsheetApp.flush();
    book.toast('Archived ' + additions.length + ' account scores.');
  } finally { lock.releaseLock(); }
}

function planScoreClose(source, history) {
  const live = source.filter(row => row.some(value => value !== ''));
  if (!live.length) throw new Error('No live scores');
  const period = live[0][0];
  function valid(row) {
    return typeof row[0] === 'string' && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(row[0])
      && typeof row[1] === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(row[1])
      && typeof row[2] === 'number' && Number.isFinite(row[2]) && row[2] >= 0 && row[2] <= 100;
  }
  const ids = new Set();
  for (const row of live) {
    if (!valid(row) || row[0] !== period || ids.has(row[1])) throw new Error('Check month, unique text IDs and numeric scores (0 to 100)');
    ids.add(row[1]);
  }
  const months = new Map();
  for (const row of history) {
    if (!valid(row)) throw new Error('Archive has an invalid month, ID or score');
    if (!months.has(row[0])) months.set(row[0], new Map());
    const scores = months.get(row[0]);
    if (scores.has(row[1])) throw new Error('Duplicate account in archived month');
    scores.set(row[1], row[2]);
  }
  if (months.has(period)) return [];
  if ([...months.keys()].some(month => month > period)) throw new Error('Backfill requires separate review');
  const year = Number(period.slice(0, 4)), month = Number(period.slice(5));
  const previous = month === 1 ? (year - 1) + '-12' : year + '-' + String(month - 1).padStart(2, '0');
  const prior = months.get(previous) || new Map();
  return live.map(([month, id, score]) => {
    if (!prior.has(id)) return [month, id, score, '', '', '', 'No prior-month score'];
    const before = prior.get(id), change = score - before;
    return [month, id, score, before, change, before ? change / before : '', before ? 'Comparable' : 'Prior score was zero'];
  });
}
