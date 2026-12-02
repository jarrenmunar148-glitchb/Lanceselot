import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSharePayload,
  buildShareUrl,
  executeArchiveShare,
  parseShareStateFromUrl,
} from './shareArchive';

test('buildShareUrl encodes non-default archive state and omits default params', () => {
  const defaultUrl = buildShareUrl('https://example.com/?autostart=1', {
    stage: 'home',
    category: 'all',
    searchQuery: '',
    rosterView: 'cards',
  });
  assert.equal(defaultUrl, 'https://example.com/?autostart=1');

  const statefulUrl = buildShareUrl('https://example.com/', {
    stage: 'characters',
    category: 'visitors',
    searchQuery: '  krogstad ',
    characterId: 'nils-krogstad',
    rosterView: 'table',
  });
  assert.equal(
    statefulUrl,
    'https://example.com/?stage=characters&category=visitors&q=krogstad&character=nils-krogstad&roster=table#characters'
  );
});

test('parseShareStateFromUrl restores valid state and safely ignores invalid values', () => {
  const parsed = parseShareStateFromUrl(
    'https://example.com/?stage=group-members&category=children&q=emmy&character=emmy-helmer&roster=table#group-members'
  );
  assert.deepEqual(parsed, {
    stage: 'group-members',
    category: 'children',
    searchQuery: 'emmy',
    characterId: 'emmy-helmer',
    rosterView: 'table',
  });

  const hashOnly = parseShareStateFromUrl('https://example.com/#conclusion');
  assert.equal(hashOnly.stage, 'conclusion');
  assert.equal(hashOnly.category, 'all');
  assert.equal(hashOnly.rosterView, 'cards');

  const invalid = parseShareStateFromUrl(
    'https://example.com/?stage=unknown&category=bogus&character=nobody&roster=grid'
  );
  assert.deepEqual(invalid, {
    stage: 'home',
    category: 'all',
    searchQuery: '',
    characterId: undefined,
    rosterView: 'cards',
  });
});

test('buildSharePayload includes stage context and stateful URL', () => {
  const payload = buildSharePayload(
    'https://example.com/',
    {
      stage: 'conclusion',
      category: 'all',
      searchQuery: '',
      rosterView: 'cards',
    },
    2
  );
  assert.equal(payload.title, 'A Doll’s House · Conclusion');
  assert.equal(payload.url, 'https://example.com/?stage=conclusion#conclusion');
  assert.ok(payload.text.includes('05. CONCLUSION'));
  assert.ok(payload.text.includes('2 custom portrait slots'));
});

test('executeArchiveShare uses Web Share API first, respects AbortError, and falls back gracefully', async () => {
  const payload = buildSharePayload('https://example.com/', { stage: 'characters' });

  let sharedWith: unknown = null;
  const webShareRes = await executeArchiveShare(payload, {
    share: async (data) => {
      sharedWith = data;
    },
    writeClipboard: async () => {
      throw new Error('should not call clipboard');
    },
  });
  assert.equal(webShareRes.status, 'shared');
  assert.equal(webShareRes.method, 'web-share');
  assert.deepEqual(sharedWith, payload);

  const abortErr = new Error('User cancelled');
  abortErr.name = 'AbortError';
  const cancelRes = await executeArchiveShare(payload, {
    share: async () => {
      throw abortErr;
    },
    writeClipboard: async () => {
      throw new Error('should not fall back on AbortError');
    },
  });
  assert.equal(cancelRes.status, 'cancelled');

  let copiedText = '';
  const fallbackClipboardRes = await executeArchiveShare(payload, {
    share: async () => {
      throw new Error('NotAllowedError');
    },
    writeClipboard: async (text) => {
      copiedText = text;
    },
  });
  assert.equal(fallbackClipboardRes.status, 'copied');
  assert.equal(fallbackClipboardRes.method, 'clipboard');
  assert.equal(copiedText, payload.url);

  const manualRes = await executeArchiveShare(payload, {});
  assert.equal(manualRes.status, 'manual');
  assert.equal(manualRes.method, 'manual');
  assert.equal(manualRes.url, payload.url);
});
