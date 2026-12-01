/**
 * Prepare balanced, single-currency postings from the five-column practice sheet.
 * Example: =SHOP_LEDGER(A2:E7, "review") or "activity" or "payout".
 * @customfunction
 */
function SHOP_LEDGER(rows, view) {
  const routes = {
    sale: ['Assets:Etsy clearing', 'Income:Shop sales'],
    fee: ['Expenses:Shop fees', 'Assets:Etsy clearing'],
    refund: ['Income:Shop refunds', 'Assets:Etsy clearing'],
    payout: ['Assets:Bank', 'Assets:Etsy clearing']
  };
  const headers = ['Date', 'Transaction ID', 'Number', 'Description', 'Notes',
    'Commodity/Currency', 'Void Reason', 'Action', 'Memo', 'Full Account Name',
    'Account Name', 'Amount With Sym', 'Amount Num.', 'Value With Sym',
    'Value Num.', 'Reconcile', 'Reconcile Date', 'Rate/Price'];
  if (!['review', 'activity', 'payout'].includes(view)) throw Error('Choose review, activity or payout.');
  const counts = new Map();
  for (const row of rows) {
    const id = String(row[0]).trim();
    counts.set(id, (counts.get(id) || 0) + 1);
  }
  const out = [view === 'review' ? ['Source ID', 'Description', 'Check before posting'] : headers];
  for (const [rawId, rawDate, rawKind, rawMemo, rawAmount] of rows) {
    if ([rawId, rawDate, rawKind, rawMemo, rawAmount].every(v => v === '')) continue;
    const id = String(rawId).trim(), kind = String(rawKind).trim().toLowerCase();
    const memo = String(rawMemo).trim(), text = String(rawAmount).trim();
    const date = rawDate instanceof Date
      ? Utilities.formatDate(rawDate, SpreadsheetApp.getActive().getSpreadsheetTimeZone(), 'yyyy-MM-dd')
      : String(rawDate).trim();
    const d = new Date(date + 'T00:00:00Z');
    const issues = [];
    if (!/^[0-9a-f]{32}$/.test(id) || counts.get(id) !== 1) issues.push('Check unique practice ID');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(d.getTime()) || d.toISOString().slice(0,10) !== date) issues.push('Check date');
    if (!Object.prototype.hasOwnProperty.call(routes, kind)) issues.push('Classify activity');
    if (!memo) issues.push('Add description');
    if (!/^\d+(\.\d{1,2})?$/.test(text) || Number(text) <= 0 || !Number.isSafeInteger(Math.round(Number(text)*100))) issues.push('Verify positive USD amount');
    if (issues.length) {
      if (view === 'review') out.push([id, memo, issues.join(' / ')]);
      continue;
    }
    if (view === 'review' || (view === 'payout') !== (kind === 'payout')) continue;
    const pair = routes[kind];
    for (let i = 0; i < 2; i++) {
      const account = pair[i], amount = ((i === 0 ? 1 : -1) * Number(text)).toFixed(2);
      out.push([date, id, '', memo, '', 'CURRENCY::USD', '', '', '', account,
        account.split(':').pop(), '', amount, '', amount, 'n', '', '1']);
    }
  }
  return out;
}
