function migrationCheck() {
  const counts = { queued: 0, ready: 4 };
  const values = Object.values(counts);
  const year = new Date(2026, 6, 1, 12).getFullYear();
  const result = values.join(', ') + ' | ' + year;
  console.log(result);
  return result;
}
