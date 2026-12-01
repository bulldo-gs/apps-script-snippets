// Fixed Toronto clock and in-memory substitutes for the services used by the tutorial.
const CalendarDate = globalThis.Date;
class Date extends CalendarDate {
  constructor(...args) { super(...(args.length ? args : ['2027-01-05T03:30:00Z'])); }
}
const outbox = [];
const byId = id => document.getElementById(id);
const zone = 'America/Toronto';
const labels = ['Email', 'Due date', 'Task', 'Reminder'];
const tasks = ['Check supply list', 'File count', 'Inspect labels'];
const runLog = [];
const Utilities = {
  formatDate(date, timeZone, pattern) {
    if (pattern !== 'yyyy-MM-dd') throw new Error('Unexpected date pattern');
    const parts = new Intl.DateTimeFormat('en', {timeZone, year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(date);
    const get = unit => parts.find(part => part.type === unit).value;
    return [get('year'), get('month'), get('day')].join('-');
  }
};
const sheet = {
  getLastRow: () => 4,
  getRange(row, col, height, width) {
    if (row === 1 && col === 1 && height === 4 && width === 4) return {
      getValues: () => [labels, ...tasks.map((task, index) => {
        const n = index + 2;
        const date = n === 3 ? '2027-01-04' : byId('due-' + n).value;
        return ['row' + n + '@example.invalid', new Date(date + 'T17:00:00Z'), task, byId('state-' + n).textContent];
      })],
      getFormulas: () => Array.from({length:4}, () => ['', '', '', ''])
    };
    if (row >= 2 && row <= 4 && col === 4 && height === undefined) return {
      setValue(value) { byId('state-' + row).textContent = value; }
    };
    throw new Error('Unexpected practice range');
  }
};
const SpreadsheetApp = {
  getActiveSpreadsheet: () => ({ getSheetByName: name => name === 'Tasks' ? sheet : null, getSpreadsheetTimeZone: () => zone }),
  flush() {}
};
const MailApp = {
  getRemainingDailyQuota: () => 10,
  sendEmail(address, subject, body) { outbox.push({ address, subject, body }); }
};
const LockService = {getScriptLock: () => ({ waitLock() {}, releaseLock() {} })};

function rehearsal(log) {
  // The three functions below are the published article source. Capture its console preview locally.
  const console = { log: text => log.push(text) };
function previewDateReminders() {
  const batch = dueReminders_();
  console.log('Ready rows: ' + (batch.rows.map(row => row.number).join(', ') || 'none'));
}

function sendDateReminders() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const {sheet, day, rows} = dueReminders_();
    if (!rows.length) return;
    if (rows.length > MailApp.getRemainingDailyQuota()) {
      throw new Error('Daily recipient quota is too low. All ready rows are still pending.');
    }
    for (const row of rows) {
      const state = sheet.getRange(row.number, 4);
      state.setValue('REVIEW ' + day);
      SpreadsheetApp.flush();
      MailApp.sendEmail(row.email, 'Due today: ' + row.task, 'Due today: ' + row.task);
      state.setValue('SENT ' + day);
      SpreadsheetApp.flush();
    }
  } finally {
    lock.releaseLock();
  }
}

function dueReminders_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName('Tasks');
  if (!sheet) throw new Error('Create a Tasks sheet first.');
  const range = sheet.getRange(1, 1, Math.max(1, sheet.getLastRow()), 4);
  const [header, ...data] = range.getValues();
  const labels = ['Email', 'Due date', 'Task', 'Reminder'];
  if (!labels.every((label, index) => header[index] === label)) {
    throw new Error('Expected A1:D1 to be Email, Due date, Task, Reminder.');
  }
  const formulas = range.getFormulas();
  const zone = book.getSpreadsheetTimeZone();
  const dateKey = date => Utilities.formatDate(date, zone, 'yyyy-MM-dd');
  const day = dateKey(new Date());
  const rows = [];
  data.forEach(([email, date, task, state], index) => {
    if (state !== 'READY') return;
    const number = index + 2;
    if (formulas[number - 1][3] || !(date instanceof Date) || !Number.isFinite(date.getTime())) {
      throw new Error('Check the date and enter READY as plain text on row ' + number);
    }
    if (dateKey(date) !== day) return;
    if (typeof email !== 'string' || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) ||
        typeof task !== 'string' || !task.trim() || /[\r\n]/.test(task)) {
      throw new Error('Check the single recipient and one-line task on row ' + number);
    }
    rows.push({number, email, task: task.trim()});
  });
  return {sheet, day, rows};
}
  return { previewDateReminders, sendDateReminders };
}

const runner = rehearsal(runLog);
function run(kind) {
  runLog.length = 0;
  try {
    if (kind === 'send') runner.sendDateReminders();
    runner.previewDateReminders();
    byId('result').textContent = runLog.join(' ') + '. Practice outbox: ' + outbox.length + '.';
  } catch (error) {
    byId('result').textContent = error.message;
  }
}
byId('preview').addEventListener('click', () => run('preview'));
byId('simulate').addEventListener('click', () => run('send'));
byId('reset').addEventListener('click', () => {
  outbox.length = 0;
  byId('due-2').value = '2027-01-04'; byId('due-4').value = '2027-01-05';
  for (const n of [2,3,4]) byId('state-' + n).textContent = n === 3 ? 'SENT 2027-01-04' : 'READY';
  byId('result').textContent = 'Practice rows reset. Select Preview ready rows to start.';
});
