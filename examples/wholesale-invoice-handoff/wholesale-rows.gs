/**
 * Turn six register columns into a CSV-ready Frappe Books 0.36 practice import.
 * A = order key, B = customer, C = item, D = quantity, E = unit rate, F = ISO date.
 * Put =WHOLESALE_ROWS(Register!B2, Register!A5:F7) in A1 of an empty sheet.
 * @customfunction
 */
function WHOLESALE_ROWS(imprint, source) {
  const prefix = String(imprint || '').trim();
  if (!prefix || !Array.isArray(source)) throw new Error('Supply an imprint and a six-column range.');
  const result = [
    ['Sales Invoice', 'Sales Invoice', 'Sales Invoice', 'Sales Invoice', 'Sales Invoice', 'Sales Invoice Item', 'Sales Invoice Item', 'Sales Invoice Item', 'Sales Invoice Item'],
    ['Invoice No', 'Number Series', 'Customer', 'Account', 'Date', 'Item', 'Rate', 'Quantity', 'Account'],
    ['SalesInvoice.name', 'SalesInvoice.numberSeries', 'SalesInvoice.party', 'SalesInvoice.account', 'SalesInvoice.date', 'SalesInvoiceItem.item', 'SalesInvoiceItem.rate', 'SalesInvoiceItem.quantity', 'SalesInvoiceItem.account'],
  ];
  const orders = new Map();
  for (let i = 0; i < source.length; i++) {
    const row = source[i];
    if (!Array.isArray(row) || row.length !== 6) throw new Error('Select exactly six columns.');
    if (row.every(value => value === '' || value === null)) continue;
    const [rawKey, rawCustomer, rawItem, quantity, rate, rawDate] = row;
    const key = String(rawKey ?? '').trim(), customer = String(rawCustomer ?? '').trim(), item = String(rawItem ?? '').trim();
    if (!key || !customer || !item) throw new Error('Input row ' + (i + 1) + ' needs an order key, customer and item.');
    if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(rate) || rate < 0) {
      throw new Error('Input row ' + (i + 1) + ' needs a positive quantity and a numeric rate of zero or more.');
    }
    const date = rawDate instanceof Date
      ? Utilities.formatDate(rawDate, SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone(), 'yyyy-MM-dd')
      : String(rawDate || '').trim();
    const utc = new Date(date + 'T00:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(utc.getTime()) || utc.toISOString().slice(0, 10) !== date) {
      throw new Error('Use a valid spreadsheet date or YYYY-MM-DD in input row ' + (i + 1) + '.');
    }
    const name = prefix + '-' + key;
    const first = orders.get(name);
    if (first && (first.customer !== customer || first.date !== date)) {
      throw new Error('Order ' + name + ' has conflicting customers or dates.');
    }
    orders.set(name, { customer, date });
    result.push([name, 'SINV-', customer, 'Debtors', date, item, rate, quantity, 'Sales']);
  }
  if (result.length === 3) throw new Error('Enter at least one order line.');
  return result;
}
