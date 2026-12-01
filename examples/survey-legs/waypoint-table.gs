/**
 * Select the six survey fields from a Sheets range that includes its header.
 * =WAYPOINT_TABLE(A1:H14)
 * @customfunction
 */
function WAYPOINT_TABLE(table) {
  if (!Array.isArray(table) || !Array.isArray(table[0])) {
    throw new Error('Select a rectangle including the header row.');
  }
  const keys = ['waypoint_id', 'trip_id', 'step', 'seen_utc', 'longitude', 'latitude'];
  const header = table[0].map(cell => String(cell).trim());
  const columns = keys.map(key => {
    const index = header.indexOf(key);
    if (index < 0 || index !== header.lastIndexOf(key)) {
      throw new Error('Expected exactly one column named ' + key);
    }
    return index;
  });
  const rows = table.slice(1).map(row => columns.map(index => {
    const value = row[index];
    return value instanceof Date ? value.toISOString() : value;
  }));
  return [keys, ...rows.filter(row => row.some(cell => cell !== '' && cell != null))];
}
