import firebaseBlueprint from '../../firebase-blueprint.json';

export type ArchiveSlotKind = 'hero' | 'conclusion' | 'character';

export const CANONICAL_CHARACTER_SLOT_IDS = [
  'nora-helmer',
  'mrs-linde',
  'anne-marie',
  'torvald-helmer',
  'nils-krogstad',
  'helene',
  'dr-rank',
  'emmy-helmer',
  'bob-helmer',
  'ivar-helmer',
] as const;

export const CANONICAL_ARCHIVE_SLOT_IDS = [
  'hero-cover',
  'conclusion-cover',
  ...CANONICAL_CHARACTER_SLOT_IDS,
] as const;

export type CanonicalArchiveSlotId = (typeof CANONICAL_ARCHIVE_SLOT_IDS)[number];

const archivePhotoProps = firebaseBlueprint.entities.ArchivePhoto.properties;

export const MAX_DATA_URL_LENGTH = 500_000; // Client target safely under blueprint/rules 550,000 cap
export const RULES_MAX_DATA_URL_LENGTH =
  archivePhotoProps.dataUrl.maxLength ?? 550_000;
export const MIN_DATA_URL_LENGTH = archivePhotoProps.dataUrl.minLength ?? 25;
export const MAX_FILE_NAME_LENGTH = archivePhotoProps.fileName.maxLength ?? 160;
export const MAX_CAPTION_LENGTH = archivePhotoProps.caption.maxLength ?? 200;
export const MAX_ID_LENGTH = archivePhotoProps.updatedByUid.maxLength ?? 128;

export const VALID_ID_REGEX = new RegExp(
  archivePhotoProps.updatedByUid.pattern ?? '^[a-zA-Z0-9_\\-]+$'
);
export const VALID_SLOT_ID_REGEX = new RegExp(
  archivePhotoProps.slotId.pattern
);
export const VALID_DATA_URL_REGEX = new RegExp(
  archivePhotoProps.dataUrl.pattern
);

export interface ArchivePhotoWriteInput {
  slotId: string;
  slotKind: ArchiveSlotKind;
  dataUrl: string;
  fileName: string;
  caption?: string;
  updatedByUid: string;
}

export interface ArchivePhotoRecord {
  slotId: CanonicalArchiveSlotId;
  slotKind: ArchiveSlotKind;
  dataUrl: string;
  fileName: string;
  caption?: string;
  updatedByUid: string;
  updatedAtMs: number;
}

export function isValidArchiveSlotId(
  slotId: unknown
): slotId is CanonicalArchiveSlotId {
  return (
    typeof slotId === 'string' &&
    VALID_ID_REGEX.test(slotId) &&
    VALID_SLOT_ID_REGEX.test(slotId) &&
    (CANONICAL_ARCHIVE_SLOT_IDS as readonly string[]).includes(slotId)
  );
}

export function inferArchiveSlotKind(slotId: string): ArchiveSlotKind | null {
  if (slotId === 'hero-cover') return 'hero';
  if (slotId === 'conclusion-cover') return 'conclusion';
  if ((CANONICAL_CHARACTER_SLOT_IDS as readonly string[]).includes(slotId)) {
    return 'character';
  }
  return null;
}

export function validateArchivePhotoInput(input: unknown): {
  valid: boolean;
  error?: string;
} {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, error: 'Archive photo payload must be an object.' };
  }

  const record = input as Record<string, unknown>;
  const allowedKeys = new Set([
    'slotId',
    'slotKind',
    'dataUrl',
    'fileName',
    'caption',
    'updatedByUid',
  ]);
  for (const key of Object.keys(record)) {
    if (!allowedKeys.has(key)) {
      return {
        valid: false,
        error: `Unexpected field "${key}" in archive photo payload.`,
      };
    }
  }

  if (!isValidArchiveSlotId(record.slotId)) {
    return { valid: false, error: 'Invalid production photo slot ID.' };
  }

  const expectedKind = inferArchiveSlotKind(record.slotId);
  if (record.slotKind !== expectedKind) {
    return {
      valid: false,
      error: 'Photo slot category does not match the selected slot.',
    };
  }

  if (
    typeof record.dataUrl !== 'string' ||
    record.dataUrl.length < MIN_DATA_URL_LENGTH ||
    record.dataUrl.length > RULES_MAX_DATA_URL_LENGTH ||
    !VALID_DATA_URL_REGEX.test(record.dataUrl)
  ) {
    return {
      valid: false,
      error:
        'Image data must be a valid base64 image within the 550 KB cloud document limit.',
    };
  }

  if (
    typeof record.fileName !== 'string' ||
    record.fileName.trim().length < 1 ||
    record.fileName.length > MAX_FILE_NAME_LENGTH
  ) {
    return { valid: false, error: 'Invalid image file name.' };
  }

  if (record.caption !== undefined) {
    if (
      typeof record.caption !== 'string' ||
      record.caption.length > MAX_CAPTION_LENGTH
    ) {
      return {
        valid: false,
        error: 'Caption must be a string of 200 characters or fewer.',
      };
    }
  }

  if (
    typeof record.updatedByUid !== 'string' ||
    record.updatedByUid.length < 1 ||
    record.updatedByUid.length > MAX_ID_LENGTH ||
    !VALID_ID_REGEX.test(record.updatedByUid)
  ) {
    return { valid: false, error: 'Authenticated editor UID is required.' };
  }

  return { valid: true };
}

export function sanitizeArchiveFileName(fileName: string): string {
  const trimmed = fileName.trim() || 'stage-photo.jpg';
  return trimmed.slice(0, MAX_FILE_NAME_LENGTH);
}

export function sanitizeArchiveCaption(caption?: string): string | undefined {
  if (!caption) return undefined;
  const trimmed = caption.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, MAX_CAPTION_LENGTH);
}

export function formatArchiveFirestoreErrorMessage(
  err: unknown,
  fallback = 'Unable to save photo to the shared cloud archive.'
): string {
  const raw = err instanceof Error ? err.message : String(err);
  let extracted = raw;
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (typeof parsed.error === 'string' && parsed.error.length > 0) {
      extracted = parsed.error;
    }
  } catch {
    // Plain error string
  }

  const lower = extracted.toLowerCase();
  if (
    lower.includes('missing or insufficient permissions') ||
    lower.includes('permission-denied')
  ) {
    return 'Permission denied: only the user who originally uploaded this slot or the archive administrator can modify or reset it.';
  }
  if (lower.includes('quota exceeded')) {
    return 'Cloud archive daily free quota has been reached. Quota resets tomorrow.';
  }
  if (lower.includes('offline') || lower.includes('unavailable')) {
    return 'Cloud archive is temporarily unreachable. Please check your internet connection and try again.';
  }
  return extracted || fallback;
}
