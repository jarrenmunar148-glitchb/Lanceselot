import { User } from 'firebase/auth';
import {
  Timestamp,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  ArchivePhotoRecord,
  CANONICAL_ARCHIVE_SLOT_IDS,
  CanonicalArchiveSlotId,
  inferArchiveSlotKind,
  sanitizeArchiveCaption,
  sanitizeArchiveFileName,
  validateArchivePhotoInput,
} from './archivePhotoSchema';

const ARCHIVE_COLLECTION = 'archivePhotos';
const USERS_COLLECTION = 'users';

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  if (typeof value === 'number') {
    return value;
  }
  return Date.now();
}

export function subscribeToArchivePhotos(
  onUpdate: (photos: Record<string, ArchivePhotoRecord>) => void,
  onError?: (error: Error) => void
): () => void {
  const latestBySlot: Record<string, ArchivePhotoRecord> = {};
  let active = true;

  const emit = () => {
    if (!active) return;
    onUpdate({ ...latestBySlot });
  };

  const unsubscribers = CANONICAL_ARCHIVE_SLOT_IDS.map((slotId) => {
    const docPath = `${ARCHIVE_COLLECTION}/${slotId}`;
    const docRef = doc(db, ARCHIVE_COLLECTION, slotId);

    return onSnapshot(
      docRef,
      (snapshot) => {
        if (!active) return;
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (
            typeof data.dataUrl === 'string' &&
            typeof data.fileName === 'string' &&
            typeof data.updatedByUid === 'string' &&
            (data.slotKind === 'hero' ||
              data.slotKind === 'conclusion' ||
              data.slotKind === 'character')
          ) {
            latestBySlot[slotId] = {
              slotId,
              slotKind: data.slotKind,
              dataUrl: data.dataUrl,
              fileName: data.fileName,
              caption:
                typeof data.caption === 'string' && data.caption.length > 0
                  ? data.caption
                  : undefined,
              updatedByUid: data.updatedByUid,
              updatedAtMs: toMillis(data.updatedAt),
            };
          }
        } else {
          delete latestBySlot[slotId];
        }
        emit();
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, docPath);
        } catch (wrapped) {
          if (onError && wrapped instanceof Error) {
            onError(wrapped);
          }
        }
      }
    );
  });

  return () => {
    active = false;
    for (const unsub of unsubscribers) {
      unsub();
    }
  };
}

export async function upsertArchivePhoto(params: {
  slotId: CanonicalArchiveSlotId;
  dataUrl: string;
  fileName: string;
  caption?: string;
  user: User;
}): Promise<void> {
  const { slotId, dataUrl, fileName, caption, user } = params;
  const slotKind = inferArchiveSlotKind(slotId);
  if (!slotKind) {
    throw new Error('Invalid production photo slot.');
  }

  const sanitizedFileName = sanitizeArchiveFileName(fileName);
  const sanitizedCaption = sanitizeArchiveCaption(caption);

  const validationPayload: Record<string, unknown> = {
    slotId,
    slotKind,
    dataUrl,
    fileName: sanitizedFileName,
    updatedByUid: user.uid,
  };
  if (sanitizedCaption !== undefined) {
    validationPayload.caption = sanitizedCaption;
  }

  const check = validateArchivePhotoInput(validationPayload);
  if (!check.valid) {
    throw new Error(check.error || 'Invalid archive photo payload.');
  }

  const docPath = `${ARCHIVE_COLLECTION}/${slotId}`;
  const docRef = doc(db, ARCHIVE_COLLECTION, slotId);

  let existingSnap;
  try {
    existingSnap = await getDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (!existingSnap.exists()) {
    const createDoc: Record<string, unknown> = {
      slotId,
      slotKind,
      dataUrl,
      fileName: sanitizedFileName,
      updatedByUid: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (sanitizedCaption !== undefined) {
      createDoc.caption = sanitizedCaption;
    }

    try {
      await setDoc(docRef, createDoc);
      return;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
  }

  const existingData = existingSnap.data();
  const updateDocPayload: Record<string, unknown> = {
    dataUrl,
    fileName: sanitizedFileName,
    updatedByUid: user.uid,
    updatedAt: serverTimestamp(),
  };

  if (sanitizedCaption !== undefined) {
    updateDocPayload.caption = sanitizedCaption;
  } else if (existingData && 'caption' in existingData) {
    updateDocPayload.caption = deleteField();
  }

  try {
    await updateDoc(docRef, updateDocPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteArchivePhoto(
  slotId: CanonicalArchiveSlotId
): Promise<void> {
  const docPath = `${ARCHIVE_COLLECTION}/${slotId}`;
  const docRef = doc(db, ARCHIVE_COLLECTION, slotId);
  try {
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function syncUserProfile(user: User): Promise<void> {
  if (!user.emailVerified) return;
  const docPath = `${USERS_COLLECTION}/${user.uid}`;
  const userRef = doc(db, USERS_COLLECTION, user.uid);
  const displayName = (user.displayName?.trim() || 'Cast Editor').slice(0, 100);

  let existingSnap;
  try {
    existingSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (!existingSnap.exists()) {
    try {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
    return;
  }

  try {
    await updateDoc(userRef, {
      displayName,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}
