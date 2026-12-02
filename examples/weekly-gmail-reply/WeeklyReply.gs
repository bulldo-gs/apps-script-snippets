// Copy to a personal Apps Script project. Set its timezone to your work timezone.
// Enable the advanced Gmail service. Preview before opting in, then add one
// hourly trigger for refreshWeeklyReply. Each window ends without a stop trigger.
const REPLY_SUBJECT = 'Back on Monday';
const REPLY_TEXT =
  'Thanks for writing. I work Monday through Wednesday and return Monday at 9 a.m. local time.';
const REPLY_STATE = 'weeklyReply.v1';
const REPLY_CONTACTS_ONLY = true;
const REPLY_DOMAIN_ONLY = false; // Workspace accounts only.

// Make a civil date by advancing calendar days on a UTC calendar used solely
// for arithmetic. Convert each endpoint to its own actual timezone offset.
function replyDate_(ymd, days) {
  const d = new Date(ymd + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function replyInstant_(date, hour, zone, format) {
  const wall = date + ' ' + hour + ':00';
  const utc = Date.parse(date + 'T' + hour + ':00:00Z');
  const offsets = new Set();
  for (const shift of [-36, 0, 36]) {
    const offset = format(new Date(utc + shift * 3600000), zone, 'Z');
    if (!/^[+-]\d{4}$/.test(offset))
      throw new Error('Unrecognized timezone offset.');
    const minutes = Number(offset.slice(1, 3)) * 60 + Number(offset.slice(3));
    offsets.add(offset[0] === '-' ? -minutes : minutes);
  }
  const matches = [...offsets]
    .map((min) => utc - min * 60000)
    .filter((ms) => format(new Date(ms), zone, 'yyyy-MM-dd HH:mm') === wall);
  if (matches.length !== 1)
    throw new Error(
      'A local boundary is ambiguous or missing. Review the timezone.'
    );
  return matches[0];
}

function replyWeek_(now, zone, format) {
  const today = format(new Date(now), zone, 'yyyy-MM-dd');
  const weekday = new Date(today + 'T12:00:00Z').getUTCDay();
  let thursday = replyDate_(today, -((weekday + 3) % 7));
  let monday = replyDate_(thursday, 4);
  if (now >= replyInstant_(monday, '09', zone, format)) {
    thursday = replyDate_(thursday, 7);
    monday = replyDate_(thursday, 4);
  }
  return {
    thursday,
    sunday: replyDate_(thursday, 3),
    monday,
    zone,
    start: replyInstant_(thursday, '00', zone, format),
    end: replyInstant_(monday, '09', zone, format)
  };
}

// VacationSettings has one date pair. Track the complete object, including
// restrictions and manual messages. Normalize omitted optional defaults.
function replySnapshot_(v) {
  return {
    enableAutoReply: !!v.enableAutoReply,
    responseSubject: v.responseSubject || '',
    responseBodyPlainText: v.responseBodyPlainText || '',
    responseBodyHtml: v.responseBodyHtml || '',
    restrictToContacts: !!v.restrictToContacts,
    restrictToDomain: !!v.restrictToDomain,
    startTime: String(v.startTime || ''),
    endTime: String(v.endTime || '')
  };
}
function replySame_(a, b) {
  return (
    JSON.stringify(replySnapshot_(a)) === JSON.stringify(replySnapshot_(b))
  );
}
function replyEmpty_(v) {
  return (
    !v.enableAutoReply &&
    !v.responseSubject &&
    !v.responseBodyPlainText &&
    !v.responseBodyHtml &&
    !v.startTime &&
    !v.endTime
  );
}

// Ports make the full decision testable without Gmail. Persist an intent
// before the single PUT, including when a network response could be lost.
function replyTick_(port, now, zone, format, enroll) {
  let state = port.load();
  if (!enroll && (!state || state.paused)) return 'paused';
  const current = replySnapshot_(port.read());
  if (!state || state.paused) {
    if (
      state &&
      state.last &&
      !state.pending &&
      replySame_(current, state.last)
    ) {
      delete state.paused;
      port.save(state);
    } else {
      if (!replyEmpty_(current)) return 'manual settings retained';
      state = { baseline: current, last: current };
    }
  }
  if (state.pending) {
    if (replySame_(current, state.pending)) {
      state.last = current;
      delete state.pending;
      port.save(state);
    } else {
      state.paused = true;
      port.save(state);
      return 'uncertain update; review settings';
    }
  }
  const expired = state.last.endTime && now >= Number(state.last.endTime);
  const ended = Object.assign({}, state.last, { enableAutoReply: false });
  const recognized =
    replySame_(current, state.last) ||
    (expired &&
      (replySame_(current, ended) || replySame_(current, state.baseline)));
  if (!recognized) {
    state.paused = true;
    port.save(state);
    return 'manual change retained; paused';
  }
  const week = replyWeek_(now, zone, format);
  // Gmail documents startTime as exclusive and accepts milliseconds.
  const desired = {
    enableAutoReply: true,
    responseSubject: REPLY_SUBJECT,
    responseBodyPlainText: REPLY_TEXT,
    restrictToContacts:
      REPLY_CONTACTS_ONLY || state.baseline.restrictToContacts,

    startTime: String(week.start - 1),
    endTime: String(week.end)
  };
  if (REPLY_DOMAIN_ONLY || state.baseline.restrictToDomain)
    desired.restrictToDomain = true;
  if (replySame_(current, desired)) return 'already scheduled';
  if (!replySame_(port.read(), current)) {
    state.paused = true;
    port.save(state);
    return 'settings changed; paused';
  }
  state.pending = desired;
  port.save(state);
  port.write(desired);
  const received = replySnapshot_(port.read());
  if (!replySame_(received, desired)) {
    state.paused = true;
    port.save(state);
    return 'readback differs; review settings';
  }
  state.last = received;
  delete state.pending;
  port.save(state);
  return 'scheduled';
}

function replyRun_(enroll) {
  const lock = LockService.getUserLock();
  if (!lock.tryLock(1000)) return 'another run is active';
  try {
    const props = PropertiesService.getUserProperties();
    const port = {
      load: () => JSON.parse(props.getProperty(REPLY_STATE) || 'null'),
      save: (s) => props.setProperty(REPLY_STATE, JSON.stringify(s)),
      read: () => Gmail.Users.Settings.getVacation('me'),
      write: (v) => Gmail.Users.Settings.updateVacation(v, 'me')
    };
    const outcome = replyTick_(
      port,
      Date.now(),
      Session.getScriptTimeZone(),
      replyFormat_,
      enroll
    );
    console.log(outcome);
    return outcome;
  } finally {
    lock.releaseLock();
  }
}

function replyFormat_(date, zone, pattern) {
  return Utilities.formatDate(date, zone, pattern);
}

function previewWeeklyReply() {
  const w = replyWeek_(Date.now(), Session.getScriptTimeZone(), replyFormat_);
  console.log(
    '%s: Thursday %s 00:00 through Sunday %s and into Monday %s until 09:00.',
    w.zone,
    w.thursday,
    w.sunday,
    w.monday
  );
  return w;
}
function startWeeklyReply() {
  return replyRun_(true);
}
function refreshWeeklyReply() {
  return replyRun_(false);
}
function pauseWeeklyReply() {
  const lock = LockService.getUserLock();
  lock.waitLock(10000);
  try {
    const props = PropertiesService.getUserProperties();
    const state = JSON.parse(props.getProperty(REPLY_STATE) || '{}');
    state.paused = true;
    props.setProperty(REPLY_STATE, JSON.stringify(state));
  } finally {
    lock.releaseLock();
  }
}
