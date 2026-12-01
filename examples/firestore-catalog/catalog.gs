/**
 * Build a create-only request for the local Firestore catalog rehearsal.
 * Columns: plain-text SKU, item name, whole-number stock, TRUE/FALSE active.
 * Example: =FIRESTORE_CATALOG(A2:D4)
 * @customfunction
 */
function FIRESTORE_CATALOG(rows) {
  if (!Array.isArray(rows) || rows.length === 0 || rows.length > 20) {
    throw new Error('Select one to twenty catalog rows without headers.');
  }
  const ids = new Set();
  const writes = rows.map((row, index) => {
    const label = 'Selected row ' + (index + 1) + ': ';
    if (!Array.isArray(row) || row.length !== 4) {
      throw new Error(label + 'select four columns.');
    }
    const [sku, item, stock, active] = row;
    if (typeof sku !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/.test(sku)) {
      throw new Error(label + 'use a plain-text SKU of 1–40 letters, digits, hyphens or underscores, starting with a letter or digit.');
    }
    if (ids.has(sku)) throw new Error(label + 'duplicate SKU ' + sku + '.');
    ids.add(sku);
    if (typeof item !== 'string' || !item.trim() || item.length > 120) {
      throw new Error(label + 'enter an item name of 1–120 characters.');
    }
    if (!Number.isSafeInteger(stock) || stock < 0) {
      throw new Error(label + 'stock must be a nonnegative whole number.');
    }
    if (typeof active !== 'boolean') {
      throw new Error(label + 'use a TRUE or FALSE checkbox value.');
    }
    return {
      update: {
        name: 'projects/demo-sheet-catalog/databases/(default)/documents/catalog/' + sku,
        fields: {
          item: {stringValue: item},
          stock: {integerValue: String(stock)},
          active: {booleanValue: active}
        }
      },
      currentDocument: {exists: false}
    };
  });
  return JSON.stringify({writes});
}
