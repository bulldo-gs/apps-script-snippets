/** @OnlyCurrentDoc */

// Run once with the form closed to responses, before installing the submit trigger.
function initializeRegistrationLedger() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const store = PropertiesService.getScriptProperties();
    for (const response of FormApp.getActiveForm().getResponses()) {
      store.setProperty(registrationKey_(response.getId()), '1');
    }
  } finally {
    lock.releaseLock();
  }
}

// Install on the Form itself: From form → On form submit.
function recordNewRegistration(e) {
  if (!e || !e.response || typeof e.response.getId !== 'function') {
    throw new Error('This handler needs a Form submit event.');
  }
  const key = registrationKey_(e.response.getId());
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const store = PropertiesService.getScriptProperties();
    if (store.getProperty(key) !== null) return false;
    store.setProperty(key, '1');
    return true;
  } finally {
    lock.releaseLock();
  }
}

function registrationKey_(id) {
  if (typeof id !== 'string' || !id) throw new Error('Missing response ID.');
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, id);
  return 'registration:' + Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, '');
}
