import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  CANONICAL_ARCHIVE_SLOT_IDS,
  RULES_MAX_DATA_URL_LENGTH,
  validateArchivePhotoInput,
} from './src/utils/archivePhotoSchema';

const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');
const BLUEPRINT_PATH = path.resolve(process.cwd(), 'firebase-blueprint.json');
const rulesText = fs.readFileSync(RULES_PATH, 'utf8');
const blueprintJson = JSON.parse(fs.readFileSync(BLUEPRINT_PATH, 'utf8')) as {
  entities: Record<string, { properties: Record<string, unknown>; required?: string[] }>;
  firestore: Record<string, unknown>;
};

const VALID_SAMPLE_DATA_URL =
  'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAA==';

/**
 * Deterministic rule-evaluator mirror of firestore.rules for Dirty Dozen payload TDD
 * (runs offline without requiring Java/Firestore emulator binaries).
 */
interface SimulatedAuth {
  uid: string;
  email?: string;
  email_verified?: boolean;
}

interface SimulatedExistingDoc {
  slotId: string;
  slotKind: 'hero' | 'conclusion' | 'character';
  dataUrl: string;
  fileName: string;
  caption?: string;
  updatedByUid: string;
  createdAt: number;
  updatedAt: number;
}

const SERVER_TIME = 1_796_209_889_000;
const BOOTSTRAP_ADMIN_EMAIL = 'jarrenmunar519@gmail.com';

function isRuleAdmin(auth: SimulatedAuth | null, adminUids: Set<string>): boolean {
  if (!auth || auth.email_verified !== true) return false;
  return auth.email === BOOTSTRAP_ADMIN_EMAIL || adminUids.has(auth.uid);
}

function evaluateArchivePhotoWrite(params: {
  operation: 'create' | 'update' | 'delete';
  auth: SimulatedAuth | null;
  slotIdParam: string;
  incoming?: Record<string, unknown>;
  existing?: SimulatedExistingDoc;
  adminUids?: Set<string>;
}): 'ALLOWED' | 'PERMISSION_DENIED' {
  const {
    operation,
    auth,
    slotIdParam,
    incoming,
    existing,
    adminUids = new Set<string>(),
  } = params;

  if (!auth || auth.email_verified !== true) return 'PERMISSION_DENIED';
  if (!(CANONICAL_ARCHIVE_SLOT_IDS as readonly string[]).includes(slotIdParam)) {
    return 'PERMISSION_DENIED';
  }

  if (operation === 'delete') {
    if (!existing) return 'PERMISSION_DENIED';
    if (isRuleAdmin(auth, adminUids) || existing.updatedByUid === auth.uid) {
      return 'ALLOWED';
    }
    return 'PERMISSION_DENIED';
  }

  if (!incoming) return 'PERMISSION_DENIED';

  // Enforce server request.time invariant
  if (operation === 'create') {
    if (incoming.createdAt !== SERVER_TIME || incoming.updatedAt !== SERVER_TIME) {
      return 'PERMISSION_DENIED';
    }
    if (incoming.slotId !== slotIdParam) return 'PERMISSION_DENIED';
    if (incoming.updatedByUid !== auth.uid) return 'PERMISSION_DENIED';

    const { createdAt: _c, updatedAt: _u, ...schemaFields } = incoming;
    const check = validateArchivePhotoInput(schemaFields);
    return check.valid ? 'ALLOWED' : 'PERMISSION_DENIED';
  }

  // Update path
  if (!existing) return 'PERMISSION_DENIED';
  if (incoming.slotId !== existing.slotId) return 'PERMISSION_DENIED';
  if (incoming.slotKind !== existing.slotKind) return 'PERMISSION_DENIED';
  if (incoming.createdAt !== existing.createdAt) return 'PERMISSION_DENIED';
  if (incoming.updatedAt !== SERVER_TIME) return 'PERMISSION_DENIED';
  if (incoming.updatedByUid !== auth.uid) return 'PERMISSION_DENIED';

  const { createdAt: _c, updatedAt: _u, ...schemaFields } = incoming;
  const check = validateArchivePhotoInput(schemaFields);
  if (!check.valid) return 'PERMISSION_DENIED';

  const admin = isRuleAdmin(auth, adminUids);
  if (admin) return 'ALLOWED';
  if (
    existing.updatedByUid === auth.uid &&
    incoming.updatedByUid === existing.updatedByUid
  ) {
    return 'ALLOWED';
  }
  return 'PERMISSION_DENIED';
}

test('firestore.rules includes default-deny safety net and covers all blueprint collections', () => {
  assert.match(rulesText, /rules_version\s*=\s*'2'/);
  assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);

  for (const collectionPath of Object.keys(blueprintJson.firestore)) {
    const rootSegment = collectionPath.split('/')[1];
    assert.ok(
      rulesText.includes(`match /${rootSegment}/`),
      `Expected firestore.rules to cover blueprint collection /${rootSegment}`
    );
  }
});

test('Dirty Dozen #1-4: denies unauthenticated, unverified, spoofed UID, and shadow-field creates', () => {
  // #1 Unauthenticated create
  assert.equal(
    evaluateArchivePhotoWrite({
      operation: 'create',
      auth: null,
      slotIdParam: 'hero-cover',
      incoming: {
        slotId: 'hero-cover',
        slotKind: 'hero',
        dataUrl: VALID_SAMPLE_DATA_URL,
        fileName: 'parlor.jpg',
        updatedByUid: 'anon',
        createdAt: SERVER_TIME,
        updatedAt: SERVER_TIME,
      },
    }),
    'PERMISSION_DENIED'
  );

  // #2 Unverified email write
  assert.equal(
    evaluateArchivePhotoWrite({
      operation: 'create',
      auth: { uid: 'user-1', email: 'unverified@example.com', email_verified: false },
      slotIdParam: 'nora-helmer',
      incoming: {
        slotId: 'nora-helmer',
        slotKind: 'character',
        dataUrl: VALID_SAMPLE_DATA_URL,
        fileName: 'nora.jpg',
        updatedByUid: 'user-1',
        createdAt: SERVER_TIME,
        updatedAt: SERVER_TIME,
      },
    }),
    'PERMISSION_DENIED'
  );

  // #3 Identity spoofing (updatedByUid != auth.uid)
  assert.equal(
    evaluateArchivePhotoWrite({
      operation: 'create',
      auth: { uid: 'user-A', email: 'a@example.com', email_verified: true },
      slotIdParam: 'nora-helmer',
      incoming: {
        slotId: 'nora-helmer',
        slotKind: 'character',
        dataUrl: VALID_SAMPLE_DATA_URL,
        fileName: 'nora.jpg',
        updatedByUid: 'user-B',
        createdAt: SERVER_TIME,
        updatedAt: SERVER_TIME,
      },
    }),
    'PERMISSION_DENIED'
  );

  // #4 Ghost / shadow field injection
  assert.equal(
    evaluateArchivePhotoWrite({
      operation: 'create',
      auth: { uid: 'user-A', email: 'a@example.com', email_verified: true },
      slotIdParam: 'nora-helmer',
      incoming: {
        slotId: 'nora-helmer',
        slotKind: 'character',
        dataUrl: VALID_SAMPLE_DATA_URL,
        fileName: 'nora.jpg',
        updatedByUid: 'user-A',
        createdAt: SERVER_TIME,
        updatedAt: SERVER_TIME,
        extraAdmin: true,
      },
    }),
    'PERMISSION_DENIED'
  );
});

test('Dirty Dozen #5-8: denies ID poisoning, XSS dataUrl, oversized payload, and timestamp forgery', () => {
  const validUser: SimulatedAuth = {
    uid: 'user-A',
    email: 'a@example.com',
    email_verified: true,
  };

  // #5 Invalid slotId / path poisoning
  assert.equal(
    evaluateArchivePhotoWrite({
      operation: 'create',
      auth: validUser,
      slotIdParam: 'unknown-slot',
      incoming: {
        slotId: 'unknown-slot',
        slotKind: 'character',
        dataUrl: VALID_SAMPLE_DATA_URL,
        fileName: 'evil.jpg',
        updatedByUid: 'user-A',
        createdAt: SERVER_TIME,
        updatedAt: SERVER_TIME,
      },
    }),
    'PERMISSION_DENIED'
  );

  // #6 XSS / non-image dataUrl
  assert.equal(
    evaluateArchivePhotoWrite({
      operation: 'create',
      auth: validUser,
      slotIdParam: 'conclusion-cover',
      incoming: {
        slotId: 'conclusion-cover',
        slotKind: 'conclusion',
        dataUrl: 'data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==',
        fileName: 'xss.html',
        updatedByUid: 'user-A',
        createdAt: SERVER_TIME,
        updatedAt: SERVER_TIME,
      },
    }),
    'PERMISSION_DENIED'
  );

  // #7 Oversized Denial-of-Wallet dataUrl (> 550000 chars)
  const oversized = `data:image/jpeg;base64,${'A'.repeat(RULES_MAX_DATA_URL_LENGTH)}`;
  assert.equal(
    evaluateArchivePhotoWrite({
      operation: 'create',
      auth: validUser,
      slotIdParam: 'conclusion-cover',
      incoming: {
        slotId: 'conclusion-cover',
        slotKind: 'conclusion',
        dataUrl: oversized,
        fileName: 'huge.jpg',
        updatedByUid: 'user-A',
        createdAt: SERVER_TIME,
        updatedAt: SERVER_TIME,
      },
    }),
    'PERMISSION_DENIED'
  );

  // #8 Client timestamp forgery
  assert.equal(
    evaluateArchivePhotoWrite({
      operation: 'create',
      auth: validUser,
      slotIdParam: 'conclusion-cover',
      incoming: {
        slotId: 'conclusion-cover',
        slotKind: 'conclusion',
        dataUrl: VALID_SAMPLE_DATA_URL,
        fileName: 'door.jpg',
        updatedByUid: 'user-A',
        createdAt: 1000,
        updatedAt: 1000,
      },
    }),
    'PERMISSION_DENIED'
  );
});

test('Dirty Dozen #9-12: enforces immutability, cross-owner denial, admin override, and server-only /admins lock', () => {
  const existingDoc: SimulatedExistingDoc = {
    slotId: 'nora-helmer',
    slotKind: 'character',
    dataUrl: VALID_SAMPLE_DATA_URL,
    fileName: 'nora-1.jpg',
    updatedByUid: 'user-A',
    createdAt: SERVER_TIME - 5000,
    updatedAt: SERVER_TIME - 5000,
  };

  // #9 Immutable field mutation (slotKind / createdAt changed)
  assert.equal(
    evaluateArchivePhotoWrite({
      operation: 'update',
      auth: { uid: 'user-A', email: 'a@example.com', email_verified: true },
      slotIdParam: 'nora-helmer',
      existing: existingDoc,
      incoming: {
        slotId: 'nora-helmer',
        slotKind: 'hero',
        dataUrl: VALID_SAMPLE_DATA_URL,
        fileName: 'nora-2.jpg',
        updatedByUid: 'user-A',
        createdAt: existingDoc.createdAt,
        updatedAt: SERVER_TIME,
      },
    }),
    'PERMISSION_DENIED'
  );

  // #10 Cross-owner update & delete denied for non-admin User B
  assert.equal(
    evaluateArchivePhotoWrite({
      operation: 'update',
      auth: { uid: 'user-B', email: 'b@example.com', email_verified: true },
      slotIdParam: 'nora-helmer',
      existing: existingDoc,
      incoming: {
        slotId: 'nora-helmer',
        slotKind: 'character',
        dataUrl: VALID_SAMPLE_DATA_URL,
        fileName: 'hijack.jpg',
        updatedByUid: 'user-B',
        createdAt: existingDoc.createdAt,
        updatedAt: SERVER_TIME,
      },
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateArchivePhotoWrite({
      operation: 'delete',
      auth: { uid: 'user-B', email: 'b@example.com', email_verified: true },
      slotIdParam: 'nora-helmer',
      existing: existingDoc,
    }),
    'PERMISSION_DENIED'
  );

  // Bootstrapped admin CAN update/delete any slot when email_verified is true
  assert.equal(
    evaluateArchivePhotoWrite({
      operation: 'update',
      auth: {
        uid: 'admin-uid',
        email: BOOTSTRAP_ADMIN_EMAIL,
        email_verified: true,
      },
      slotIdParam: 'nora-helmer',
      existing: existingDoc,
      incoming: {
        slotId: 'nora-helmer',
        slotKind: 'character',
        dataUrl: VALID_SAMPLE_DATA_URL,
        fileName: 'nora-admin.jpg',
        updatedByUid: 'admin-uid',
        createdAt: existingDoc.createdAt,
        updatedAt: SERVER_TIME,
      },
    }),
    'ALLOWED'
  );

  // #11 & #12 Rules enforce strict /admins read-only, /users owner/admin isolation, and email_verified on admin email
  assert.match(rulesText, /match \/admins\/\{userId\}[\s\S]*allow list, write: if false;/);
  assert.match(rulesText, /isVerifiedUser\(\) && \(\s*request\.auth\.token\.email == 'jarrenmunar519@gmail\.com'/);
  assert.match(rulesText, /match \/users\/\{userId\}[\s\S]*allow get: if isValidId\(userId\) && \(isOwner\(userId\) \|\| isAdmin\(\)\);/);
  assert.match(rulesText, /allow list: if isSignedIn\(\) && \(/);
});
