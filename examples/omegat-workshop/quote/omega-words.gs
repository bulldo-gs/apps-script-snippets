/**
 * Reads the word counts from OmegaT's project_stats.json.
 * Returns three cells: all source words, words in unique segments, internal repeats.
 * @param {string} stats JSON text from one cell.
 * @return {number[][]}
 * @customfunction
 */
function OMEGAWORDS(stats) {
  if (typeof stats !== 'string' || !stats.trim()) {
    throw new Error('Pass a cell containing OmegaT statistics JSON.');
  }
  var report;
  try {
    report = JSON.parse(stats);
  } catch (error) {
    throw new Error('The cell must contain valid JSON.');
  }
  var total = report && report.total && report.total.words;
  var unique = report && report.unique && report.unique.words;
  if (!Number.isSafeInteger(total) || !Number.isSafeInteger(unique) ||
      unique < 0 || total < unique || (total > 0 && unique === 0)) {
    throw new Error('Check total.words and unique.words in the project statistics.');
  }
  return [[total, unique, total - unique]];
}
