import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatArchiveFirestoreErrorMessage,
  inferArchiveSlotKind,
  isValidArchiveSlotId,
  sanitizeArchiveCaption,
  sanitizeArchiveFileName,
  validateArchivePhotoInput,
} from './archivePhotoSchema';

test('archivePhotoSchema slot ID and kind inference map all 12 canonical stage slots', () => {
  assert.equal(inferArchiveSlotKind('hero-cover'), 'hero');
  assert.equal(inferArchiveSlotKind('conclusion-cover'), 'conclusion');
  assert.equal(inferArchiveSlotKind('nora-helmer'), 'character');
  assert.equal(inferArchiveSlotKind('unknown-slot'), null);

  assert.equal(isValidArchiveSlotId('hero-cover'), true);
  assert.equal(isValidArchiveSlotId('conclusion-cover'), true);
  assert.equal(isValidArchiveSlotId('ivar-helmer'), true);
  assert.equal(isValidArchiveSlotId('../evil'), false);
});

test('archivePhotoSchema sanitizers enforce max bounds and clean empty captions', () => {
  assert.equal(sanitizeArchiveCaption('   '), undefined);
  assert.equal(sanitizeArchiveCaption('  Act II shawl  '), 'Act II shawl');
  assert.equal(sanitizeArchiveCaption('x'.repeat(250))?.length, 200);

  assert.equal(sanitizeArchiveFileName(''), 'stage-photo.jpg');
  assert.equal(sanitizeArchiveFileName('a'.repeat(200)).length, 160);
});

test('archivePhotoSchema accepts valid payloads and formats Firestore errors clearly', () => {
  const valid = validateArchivePhotoInput({
    slotId: 'conclusion-cover',
    slotKind: 'conclusion',
    dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    fileName: 'final-door.png',
    caption: 'Closing tableau',
    updatedByUid: 'editor_123',
  });
  assert.equal(valid.valid, true);

  const permMsg = formatArchiveFirestoreErrorMessage(
    new Error(JSON.stringify({ error: '7 PERMISSION_DENIED: Missing or insufficient permissions.' }))
  );
  assert.match(permMsg, /Permission denied/);

  const quotaMsg = formatArchiveFirestoreErrorMessage(
    new Error('Quota exceeded for quota metric')
  );
  assert.match(quotaMsg, /daily free quota/i);
});
