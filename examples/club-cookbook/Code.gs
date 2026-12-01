/**
 * Keep the recipes a cookbook editor has marked Approved, in submission order.
 * Repeated titles remain separate. Pass the range including its header row.
 * @param {Array<Array<string>>} rows Rows from the response sheet.
 * @return {Array<Array<string>>} Title, credit, ingredients and directions.
 * @customfunction
 */
function COOKBOOK_APPROVED(rows) {
  const fields = ['Status', 'Recipe', 'Print credit', 'Ingredients', 'Directions'];
  if (!Array.isArray(rows) || !Array.isArray(rows[0])) {
    throw new Error('Select the response table, including the header row.');
  }
  const headers = rows[0].map(value => String(value).trim());
  const columns = fields.map(field => {
    const index = headers.indexOf(field);
    if (index < 0 || headers.lastIndexOf(field) !== index) {
      throw new Error('Use exactly one column named ' + field + '.');
    }
    return index;
  });
  const result = [fields.slice(1)];
  for (let index = 1; index < rows.length; index++) {
    const values = columns.map(column => String(rows[index][column] ?? '').trim());
    if (values[0] !== 'Approved') continue;
    const missing = values.findIndex((value, field) => field > 0 && value === '');
    if (missing !== -1) {
      throw new Error('Row ' + (index + 1) + ' is approved but has no ' + fields[missing] + '.');
    }
    result.push(values.slice(1));
  }
  return result;
}
