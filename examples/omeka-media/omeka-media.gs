/**
 * Prepare one Omeka S Item import row per object. Select three columns with
 * plain-text identifier, item title and one public media URL, without headers.
 * Example: =OMEKAMEDIA(A2:C8)
 * @customfunction
 */
function OMEKAMEDIA(rows) {
  if (!Array.isArray(rows)) throw new Error('Select the three source columns.');
  const items = new Map();
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!Array.isArray(row) || row.length !== 3) throw new Error('Select exactly three columns.');
    if (row.every(value => value === '')) continue;
    const [identifier, title, url] = row;
    const issue = message => new Error('Selected row ' + (i + 1) + ': ' + message);
    if (typeof identifier !== 'string' || !identifier || identifier.trim() !== identifier) {
      throw issue('use a plain-text identifier with no leading or trailing spaces.');
    }
    if (typeof title !== 'string' || !title.trim()) throw issue('enter the item title.');
    if (typeof url !== 'string' || !/^https?:\/\/[^\s|/?#]+(?:[/?#][^\s|]*)?$/i.test(url)) {
      throw issue('enter one HTTP(S) media URL without spaces or a pipe character.');
    }
    const item = items.get(identifier) || { title, urls: new Set() };
    if (item.title !== title) throw issue('the same identifier has two different item titles.');
    if (item.urls.has(url)) throw issue('the same media URL appears twice for this identifier.');
    item.urls.add(url);
    items.set(identifier, item);
  }
  const result = [['dcterms:identifier', 'dcterms:title', 'Media URLs']];
  for (const [id, item] of items) result.push([id, item.title, Array.from(item.urls).join('|')]);
  return result;
}
