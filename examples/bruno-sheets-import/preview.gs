/**
 * Preview the three order columns an API response would produce.
 * Run previewApiItems(JSON.parse(response.getContentText())) after fetching.
 * This function reads its argument and returns a table with a header.
 */
function previewApiItems(payload) {
  if (!payload || !Array.isArray(payload.items)) {
    throw new Error('Expected items to be an array. Check the API response before importing.');
  }
  const fields = ['account', 'openOrders', 'reviewed'];
  const table = [fields];
  for (const [index, record] of payload.items.entries()) {
    if (record === null || typeof record !== 'object' || Array.isArray(record)) {
      throw new Error('Expected a record at items[' + index + '].');
    }
    const cells = fields.map(key => {
      const value = record[key];
      if (value == null) return '';
      if (!['string', 'number', 'boolean'].includes(typeof value)) {
        throw new Error('Expected a single cell value for ' + key + ' at items[' + index + '].');
      }
      return value;
    });
    table.push(cells);
  }
  return table;
}
