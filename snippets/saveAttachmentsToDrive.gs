// Walkthrough: https://bulldo.gs/save-gmail-attachments-to-drive-in-gmail/
// Enable the advanced Drive service (v3). Set the three Script Properties in the guide.
function attachmentTarget_() {
  const config = PropertiesService.getScriptProperties().getProperties();
  const header = (config.MESSAGE_ID || '').trim().replace(/^<([^<>]+)>$/, '$1');
  if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+$/.test(header)) throw Error('Use a simple complete Message-ID header.');
  if (!/^[A-Za-z0-9_-]+$/.test(config.FOLDER_ID || '') || !config.FOLDER_NAME) throw Error('Set FOLDER_ID and FOLDER_NAME.');
  const folder = Drive.Files.get(config.FOLDER_ID, { fields: 'id,name,mimeType,trashed,ownedByMe,capabilities(canAddChildren)' });
  if (folder.mimeType !== 'application/vnd.google-apps.folder' || folder.trashed || !folder.ownedByMe ||
      !folder.capabilities.canAddChildren || folder.name !== config.FOLDER_NAME) throw Error('Check the folder ID, name, ownership and write access.');

  const threads = GmailApp.search('in:anywhere rfc822msgid:' + header, 0, 2);
  if (threads.length !== 1) throw Error('Expected one matching conversation.');
  const matches = threads[0].getMessages().filter(message => {
    const value = (message.getHeader('Message-ID') || '').trim();
    return value === '<' + header + '>' || value === header;
  });
  if (matches.length !== 1) throw Error('Expected exactly one message with that header.');
  const message = matches[0];
  return { folder, messageId: message.getId(), parts: message.getAttachments({includeInlineImages: false, includeAttachments: true}) };
}

function previewAttachments() {
  const target = attachmentTarget_();
  console.log('Regular attachments: %s. Destination: https://drive.google.com/drive/folders/%s', target.parts.length, target.folder.id);
}

function attachmentHash_(bytes) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes)
    .map(byte => (byte & 255).toString(16).padStart(2, '0')).join('');
}

function saveAttachmentsToDrive() {
  const lock = LockService.getUserLock();
  lock.waitLock(10000);
  try {
    const {folder, messageId, parts} = attachmentTarget_();
    const ledger = PropertiesService.getUserProperties();
    const occurrences = new Map();
    const fields = 'id,name,parents,trashed,sha256Checksum';
    for (const part of parts) {
      const name = part.getName() || 'attachment';
      const hash = attachmentHash_(part.getBytes());
      const identity = JSON.stringify([folder.id, messageId, name, part.getContentType(), hash]);
      const n = (occurrences.get(identity) || 0) + 1;
      occurrences.set(identity, n);
      const key = 'attachment.' + attachmentHash_(Utilities.newBlob(identity + '#' + n).getBytes());
      let id = ledger.getProperty(key);
      let file;
      if (id) {
        // A failed read can also follow an interrupted reservation. Only retry this exact ID.
        try { file = Drive.Files.get(id, {fields}); } catch (ignored) {}
      } else {
        id = Drive.Files.generateIds({count: 1, space: 'drive'}).ids[0];
        ledger.setProperty(key, id);
      }
      if (!file) {
        const metadata = {id, name, parents: [folder.id]};
        try { file = Drive.Files.create(metadata, part.copyBlob(), {fields}); }
        catch (createError) {
          // Drive may have accepted an upload whose response was lost.
          try { file = Drive.Files.get(id, {fields}); } catch (ignored) { throw createError; }
        }
      }
      if (file.id !== id || file.trashed || file.name !== name || !file.parents?.includes(folder.id) ||
          file.sha256Checksum !== hash) throw Error('Reserved file differs. Inspect the original destination before retrying.');
    }
    console.log('Verified %s regular attachments in the configured folder.', parts.length);
  } finally { lock.releaseLock(); }
}
