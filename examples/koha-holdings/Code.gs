/**
 * Convert four columns of practice holdings into one MARCXML batch.
 * @param {Array<Array<string>>} rows Title ID, title, barcode and home branch, including headers.
 * @return {string} The complete MARCXML document.
 * @customfunction
 */
function WORKSHOP_MARC_XML(rows) {
  const headers = ['Title ID', 'Title', 'Barcode', 'Home branch'];
  if (rows.length < 2 || rows[0].length !== headers.length ||
      headers.some((name, i) => rows[0][i] !== name)) {
    throw new Error('Select the four workshop columns, including their headers and at least one holding.');
  }
  const titles = new Map();
  const seen = new Set();
  for (let index = 1; index < rows.length; index++) {
    const row = rows[index];
    if (row.length !== 4 || row.some(value => typeof value !== 'string' || !value ||
        value !== value.trim() || /[\u0000-\u001F\uFFFE\uFFFF]/.test(value))) {
      throw new Error('Check row ' + (index + 1) + '. Each value must be plain text with no surrounding spaces or control characters.');
    }
    const [id, title, barcode, branch] = row;
    if (seen.has(barcode)) throw new Error('Repeated barcode on row ' + (index + 1) + '.');
    seen.add(barcode);
    if (!['MAIN', 'WEST'].includes(branch)) throw new Error('Use the practice branch MAIN or WEST.');
    if (!titles.has(id)) titles.set(id, { title, holdings: [] });
    const record = titles.get(id);
    if (record.title !== title) throw new Error('One title ID has two different titles. Review row ' + (index + 1) + '.');
    record.holdings.push({ barcode, branch });
  }
  const escape = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const sub = (code, value) => '<subfield code="' + code + '">' + escape(value) + '</subfield>';
  const field = (tag, ind1, ind2, contents) => '    <datafield tag="' + tag +
    '" ind1="' + ind1 + '" ind2="' + ind2 + '">' + contents + '</datafield>';
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<collection xmlns="http://www.loc.gov/MARC21/slim">'];
  for (const [id, record] of titles) {
    xml.push('  <record>', '    <leader>00000nam a2200000 i 4500</leader>',
      '    <controlfield tag="001">' + escape(id) + '</controlfield>',
      field('245', '0', '0', sub('a', record.title)), field('942', ' ', ' ', sub('c', 'BOOK')));
    for (const copy of record.holdings) {
      xml.push(field('952', ' ', ' ', sub('a', copy.branch) + sub('b', copy.branch) +
        sub('p', copy.barcode) + sub('y', 'BOOK')));
    }
    xml.push('  </record>');
  }
  xml.push('</collection>');
  return xml.join('\n') + '\n';
}
