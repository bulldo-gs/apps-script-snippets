const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, 'WeeklyReply.gs'), 'utf8');
const api = vm.createContext({ Date, console: { log() {} } });
vm.runInContext(source, api);
const zone = 'America/Toronto';
function format(date, timezone, pattern) {
  const values = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'longOffset'
    })
      .formatToParts(date)
      .map(({ type, value }) => [type, value])
  );
  if (pattern === 'Z')
    return values.timeZoneName === 'GMT'
      ? '+0000'
      : values.timeZoneName.replace('GMT', '').replace(':', '');
  const day = values.year + '-' + values.month + '-' + values.day;
  if (pattern === 'yyyy-MM-dd') return day;
  assert.equal(pattern, 'yyyy-MM-dd HH:mm');
  return day + ' ' + values.hour + ':' + values.minute;
}
function store(initial = {}) {
  let current = structuredClone(initial),
    state = null;
  const port = {
    writes: [],
    load: () => structuredClone(state),
    save: (s) => {
      state = structuredClone(s);
    },
    read: () => structuredClone(current),
    write: (v) => {
      current = structuredClone(v);
      port.writes.push(v);
    },
    manual: (v) => {
      current = structuredClone(v);
    }
  };
  return port;
}
const before = Date.parse('2027-03-10T16:00:00Z');
function tick(s, now = before, enroll = false) {
  return api.replyTick_(s, now, zone, format, enroll);
}
test('spring and fall preserve the Toronto wall clocks', () => {
  for (const [now, first, last, hours] of [
    ['2027-03-10T16:00Z', '2027-03-11T05:00Z', '2027-03-15T13:00Z', 104],
    ['2026-10-28T16:00Z', '2026-10-29T04:00Z', '2026-11-02T14:00Z', 106],
    ['2026-12-02T16:00Z', '2026-12-03T05:00Z', '2026-12-07T14:00Z', 105]
  ]) {
    const w = api.replyWeek_(Date.parse(now), zone, format);
    assert.equal(w.start, Date.parse(first));
    assert.equal(w.end, Date.parse(last));
    assert.equal((w.end - w.start) / 3600000, hours);
    assert.equal(api.replyWeek_(w.end - 1, zone, format).start, w.start);
    assert(api.replyWeek_(w.end, zone, format).start > w.end);
  }
});
test('spring boundaries produce exactly the intended millisecond eligibility', () => {
  const s = store();
  assert.equal(tick(s, before, true), 'scheduled');
  const setting = s.read();
  const start = Date.parse('2027-03-11T05:00Z'),
    end = Date.parse('2027-03-15T13:00Z');
  const repliesAt = (ms) =>
    ms > Number(setting.startTime) && ms < Number(setting.endTime);
  assert.deepEqual([start - 1, start, end - 1, end].map(repliesAt), [
    false,
    true,
    true,
    false
  ]);
  assert.equal(tick(s, end - 1), 'already scheduled');
  assert.equal(s.writes.length, 1);
  assert.equal(tick(s, end), 'scheduled');
  assert.equal(s.writes.length, 2);
});
test('a disabled saved draft and an active or future manual vacation survive enrollment', () => {
  for (const current of [
    { responseSubject: 'Saved holiday draft' },
    { responseBodyHtml: '<b>Family leave</b>' },
    {
      enableAutoReply: true,
      startTime: String(before + 2e8),
      endTime: String(before + 5e8)
    }
  ]) {
    const s = store(current);
    assert.equal(tick(s, before, true), 'manual settings retained');
    assert.deepEqual(s.read(), current);
    assert.equal(s.writes.length, 0);
  }
});
test('an edit to any manual field pauses subsequent triggers and retains the override', () => {
  for (const changes of [
    { enableAutoReply: false },
    { responseSubject: 'Family leave' },
    { responseBodyHtml: '<b>My holiday reply</b>' },
    { restrictToContacts: false },
    { restrictToDomain: true },
    { responseBodyPlainText: 'Back next month' },
    { startTime: '100' },
    { endTime: '100' }
  ]) {
    const s = store();
    tick(s, before, true);
    const manual = { ...s.read(), ...changes };
    s.manual(manual);
    assert.equal(tick(s), 'manual change retained; paused');
    assert.equal(tick(s, before + 2e8), 'paused');
    assert.deepEqual(s.read(), manual);
    assert.equal(s.writes.length, 1);
  }
});
test('contact-only default and existing domain restriction persist across a rollover', () => {
  const s = store({ restrictToDomain: true });
  tick(s, before, true);
  assert.equal(s.read().restrictToContacts, true);
  assert.equal(s.read().restrictToDomain, true);
  const end = Number(s.read().endTime);
  s.manual({ ...s.read(), enableAutoReply: false });
  tick(s, end);
  assert.equal(s.read().restrictToDomain, true);
  assert.equal(s.writes.length, 2);
  s.manual({ restrictToDomain: true });
  tick(s, Number(s.writes[1].endTime));
  assert.equal(s.writes.length, 3);
});
test('uncertain write recovery, unexpected HTML normalization and last-moment edits', () => {
  const s = store(),
    write = s.write;
  s.write = (v) => {
    write(v);
    throw Error('lost receipt');
  };
  assert.throws(() => tick(s, before, true));
  s.write = write;
  assert.equal(tick(s), 'already scheduled');
  assert.equal(s.writes.length, 1);
  const changed = store();
  const put = changed.write;
  changed.write = (v) => {
    put(v);
    changed.manual({ ...v, responseBodyHtml: '<p>provider rewrote</p>' });
  };
  assert.equal(
    tick(changed, before, true),
    'readback differs; review settings'
  );
  assert.equal(tick(changed), 'paused');
  const race = store();
  let reads = 0;
  const read = race.read;
  race.read = () =>
    ++reads === 1
      ? read()
      : { enableAutoReply: true, responseSubject: 'Manual' };
  assert.equal(tick(race, before, true), 'settings changed; paused');
  assert.equal(race.writes.length, 0);
});
test('unarmed and contending triggers leave the settings store alone', () => {
  const s = store();
  assert.equal(tick(s), 'paused');
  assert.equal(s.writes.length, 0);
  const locked = vm.createContext({
    LockService: { getUserLock: () => ({ tryLock: () => false }) }
  });
  vm.runInContext(source, locked);
  assert.equal(locked.refreshWeeklyReply(), 'another run is active');
});
test('clearing a completed manual holiday permits explicit resumption only', () => {
  const s = store();
  tick(s, before, true);
  s.manual({
    enableAutoReply: true,
    responseBodyPlainText: 'Leave through April'
  });
  assert.equal(tick(s), 'manual change retained; paused');
  assert.equal(tick(s, before, true), 'manual settings retained');
  s.manual({});
  assert.equal(tick(s, before + 21 * 86400000), 'paused');
  assert.equal(tick(s, before + 21 * 86400000, true), 'scheduled');
});
test('dry preview uses project timezone and handles two independently copied script setups', () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'appsscript.json'))
  );
  assert.deepEqual(manifest.oauthScopes, [
    'https://www.googleapis.com/auth/gmail.settings.basic'
  ]);
  for (const timezone of [manifest.timeZone, 'Asia/Kathmandu']) {
    let read = 0;
    const runtime = vm.createContext({
      Date,
      console: { log() {} },
      Session: { getScriptTimeZone: () => timezone },
      Utilities: { formatDate: format },
      Gmail: { Users: { Settings: { getVacation: () => read++ } } }
    });
    vm.runInContext(source, runtime);
    const result = runtime.previewWeeklyReply();
    assert.equal(result.zone, timezone);
    assert.equal(read, 0);
    assert.equal(
      format(new Date(result.start), timezone, 'yyyy-MM-dd HH:mm'),
      result.thursday + ' 00:00'
    );
    assert.equal(
      format(new Date(result.end), timezone, 'yyyy-MM-dd HH:mm'),
      result.monday + ' 09:00'
    );
  }
});

test('a pasted script runs preview, start, time trigger and pause through the documented services', () => {
  const props = new Map();
  const calls = [];
  let lockDepth = 0, settings = {restrictToDomain: true};
  class FixedDate extends Date {static now() {return before;}}
  const fake = vm.createContext({Date: FixedDate, console: {log(){}},
    Utilities: {formatDate: format}, Session: {getScriptTimeZone: () => zone},
    LockService: {getUserLock: () => ({
      tryLock: () => {assert.equal(lockDepth++, 0);return true;},
      waitLock: () => {assert.equal(lockDepth++, 0);},
      releaseLock: () => {assert.equal(--lockDepth, 0);}
    })},
    PropertiesService: {getUserProperties: () => ({getProperty: k => props.get(k),
      setProperty: (k, v) => props.set(k, v)})},
    Gmail: {Users: {Settings: {
      getVacation: user => {assert.equal(user,'me');calls.push('get');return structuredClone(settings);},
      updateVacation: (v,user) => {assert.equal(user,'me');assert.equal(v.restrictToDomain,true);calls.push('put');settings=structuredClone(v);}
    }}}
  });
  vm.runInContext(source,fake);
  assert.equal(fake.previewWeeklyReply().sunday,'2027-03-14');assert.deepEqual(calls,[]);
  assert.equal(fake.refreshWeeklyReply(),'paused');assert.deepEqual(calls,[]);
  assert.equal(fake.startWeeklyReply(),'scheduled');
  assert.equal(fake.refreshWeeklyReply(),'already scheduled');
  fake.pauseWeeklyReply();const beforePause=calls.length;
  assert.equal(fake.refreshWeeklyReply(),'paused');assert.equal(calls.length,beforePause);
  assert.equal(fake.startWeeklyReply(),'already scheduled');
  assert.equal(calls.filter(c=>c==='put').length,1);
});
