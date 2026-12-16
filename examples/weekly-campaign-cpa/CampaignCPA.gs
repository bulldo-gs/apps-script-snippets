/**
 * Reconcile two Google Sheets ranges by day and campaign before dividing.
 * @param {Array<Array<*>>} ads Day, campaign ID, integer spend in cents (one currency).
 * @param {Array<Array<*>>} crm Day, campaign ID, nonnegative purchase count.
 * @return {Array<Array<*>>} Per-key totals and warnings. Exclude input headers.
 * @customfunction
 */
function CAMPAIGN_CPA(ads, crm) {
  const groups = new Map();
  function add(rows, source) {
    if (!Array.isArray(rows)) throw new Error(source + ': pass a three-column range');
    rows.forEach(function (row, index) {
      if (!Array.isArray(row) || row.length !== 3) throw new Error(source + ': expected three columns');
      if (row.every(value => value === '')) return;
      let [day, id, amount] = row;
      if (day instanceof Date) {
        day = Utilities.formatDate(day, SpreadsheetApp.getActive().getSpreadsheetTimeZone(), 'yyyy-MM-dd');
      }
      if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
          !Number.isFinite(Date.parse(day)) || new Date(day).toISOString().slice(0, 10) !== day ||
          typeof id !== 'string' || !id.trim() || id !== id.trim() ||
          !Number.isSafeInteger(amount) || amount < 0) {
        throw new Error(source + ' input row ' + (index + 1) + ': check date, plain-text ID and whole nonnegative amount');
      }
      const key = JSON.stringify([day, id]);
      const entry = groups.get(key) || {day, id, ads: 0, crm: 0, adsRows: 0, crmRows: 0};
      entry[source] += amount;
      if (!Number.isSafeInteger(entry[source])) throw new Error('Total exceeds the exact integer range');
      entry[source + 'Rows']++;
      groups.set(key, entry);
    });
  }
  add(ads, 'ads');
  add(crm, 'crm');
  const output = [['Day', 'Campaign', 'Ads rows', 'CRM rows', 'Spend', 'Purchases', 'CPA', 'Check']];
  for (const group of groups.values()) {
    const {day, id, ads: cents, crm: purchases, adsRows, crmRows} = group;
    const checks = [];
    if (!adsRows || !crmRows) checks.push('Missing ' + (adsRows ? 'CRM' : 'Ads') + ' rows');
    if (adsRows && crmRows && (adsRows > 1 || crmRows > 1)) checks.push('Join would repeat source rows');
    if (crmRows && !purchases) checks.push('Zero purchases');
    output.push([day, id, adsRows, crmRows, adsRows ? cents / 100 : '', crmRows ? purchases : '',
      adsRows && crmRows && purchases ? cents / 100 / purchases : '', checks.join(' / ') || 'OK']);
  }
  return output;
}
