import { validateImageFile } from './castData';

export interface StoredCharacterPhoto {
  characterId: string;
  dataUrl: string;
  caption?: string;
  fileName: string;
  updatedAt: number;
}

export interface StoredHeroPhoto {
  id: 'hero-cover';
  dataUrl: string;
  fileName: string;
  updatedAt: number;
}

export interface StoredConclusionPhoto {
  id: 'conclusion-cover';
  dataUrl: string;
  fileName: string;
  updatedAt: number;
}

const DB_NAME = 'dolls_house_archive_db';
const DB_VERSION = 2;
const CHARACTER_STORE = 'character_photos';
const HERO_STORE = 'hero_photos';

const LS_CHARACTER_KEY = 'dolls_house_character_photos_v1';
const LS_HERO_KEY = 'dolls_house_hero_photo_v1';
const LS_CONCLUSION_KEY = 'dolls_house_conclusion_photo_v1';

function openArchiveDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(CHARACTER_STORE)) {
        db.createObjectStore(CHARACTER_STORE, { keyPath: 'characterId' });
      }
      if (!db.objectStoreNames.contains(HERO_STORE)) {
        db.createObjectStore(HERO_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

function readLocalStorageRecord<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalStorageRecord<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors if falling back from IndexedDB
  }
}

export async function loadAllCharacterPhotos(): Promise<Record<string, StoredCharacterPhoto>> {
  try {
    const db = await openArchiveDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(CHARACTER_STORE, 'readonly');
      const store = tx.objectStore(CHARACTER_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const result: Record<string, StoredCharacterPhoto> = {};
        for (const item of req.result as StoredCharacterPhoto[]) {
          result[item.characterId] = item;
        }
        resolve(result);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return readLocalStorageRecord<Record<string, StoredCharacterPhoto>>(LS_CHARACTER_KEY, {});
  }
}

export async function saveCharacterPhoto(photo: StoredCharacterPhoto): Promise<void> {
  try {
    const db = await openArchiveDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(CHARACTER_STORE, 'readwrite');
      tx.objectStore(CHARACTER_STORE).put(photo);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const current = readLocalStorageRecord<Record<string, StoredCharacterPhoto>>(LS_CHARACTER_KEY, {});
    current[photo.characterId] = photo;
    writeLocalStorageRecord(LS_CHARACTER_KEY, current);
  }
}

export async function removeCharacterPhoto(characterId: string): Promise<void> {
  try {
    const db = await openArchiveDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(CHARACTER_STORE, 'readwrite');
      tx.objectStore(CHARACTER_STORE).delete(characterId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const current = readLocalStorageRecord<Record<string, StoredCharacterPhoto>>(LS_CHARACTER_KEY, {});
    delete current[characterId];
    writeLocalStorageRecord(LS_CHARACTER_KEY, current);
  }
}

export async function loadHeroPhoto(): Promise<StoredHeroPhoto | null> {
  try {
    const db = await openArchiveDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(HERO_STORE, 'readonly');
      const req = tx.objectStore(HERO_STORE).get('hero-cover');
      req.onsuccess = () => resolve((req.result as StoredHeroPhoto | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return readLocalStorageRecord<StoredHeroPhoto | null>(LS_HERO_KEY, null);
  }
}

export async function saveHeroPhoto(photo: StoredHeroPhoto): Promise<void> {
  try {
    const db = await openArchiveDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(HERO_STORE, 'readwrite');
      tx.objectStore(HERO_STORE).put(photo);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    writeLocalStorageRecord(LS_HERO_KEY, photo);
  }
}

export async function removeHeroPhoto(): Promise<void> {
  try {
    const db = await openArchiveDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(HERO_STORE, 'readwrite');
      tx.objectStore(HERO_STORE).delete('hero-cover');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    try {
      window.localStorage.removeItem(LS_HERO_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}

export async function loadConclusionPhoto(): Promise<StoredConclusionPhoto | null> {
  try {
    const db = await openArchiveDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(HERO_STORE, 'readonly');
      const req = tx.objectStore(HERO_STORE).get('conclusion-cover');
      req.onsuccess = () =>
        resolve((req.result as StoredConclusionPhoto | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return readLocalStorageRecord<StoredConclusionPhoto | null>(
      LS_CONCLUSION_KEY,
      null
    );
  }
}

export async function saveConclusionPhoto(
  photo: StoredConclusionPhoto
): Promise<void> {
  try {
    const db = await openArchiveDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(HERO_STORE, 'readwrite');
      tx.objectStore(HERO_STORE).put(photo);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    writeLocalStorageRecord(LS_CONCLUSION_KEY, photo);
  }
}

export async function removeConclusionPhoto(): Promise<void> {
  try {
    const db = await openArchiveDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(HERO_STORE, 'readwrite');
      tx.objectStore(HERO_STORE).delete('conclusion-cover');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    try {
      window.localStorage.removeItem(LS_CONCLUSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}

export async function processImageFileToDataUrl(
  file: File,
  maxDimension = 1200
): Promise<string> {
  const check = validateImageFile({
    name: file.name,
    type: file.type,
    size: file.size,
  });
  if (!check.valid) {
    throw new Error(check.error || 'Invalid image file.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });

  // Resize & compress gently so every image stays safely under Firestore's 1 MiB document budget
  if (typeof document === 'undefined') {
    return rawDataUrl;
  }

  const maxTargetChars = 500_000;

  return await new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const largestSide = Math.max(img.width, img.height);
      if (largestSide === 0) {
        resolve(rawDataUrl);
        return;
      }

      // If image is already compact and valid base64 data URI, keep original
      if (
        largestSide <= maxDimension &&
        rawDataUrl.length <= maxTargetChars &&
        /^data:image\/(jpeg|jpg|png|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/.test(
          rawDataUrl
        )
      ) {
        resolve(rawDataUrl);
        return;
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        if (rawDataUrl.length <= maxTargetChars) {
          resolve(rawDataUrl);
        } else {
          reject(new Error('Unable to compress image for cloud storage.'));
        }
        return;
      }

      const dimensionSteps = [
        Math.min(largestSide, maxDimension),
        1024,
        800,
        640,
      ];
      const qualitySteps = [0.85, 0.72, 0.58, 0.45];

      let bestCandidate = '';
      for (const dim of dimensionSteps) {
        const scale = Math.min(1, dim / largestSide);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        canvas.width = width;
        canvas.height = height;
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        for (const quality of qualitySteps) {
          try {
            const candidate = canvas.toDataURL('image/jpeg', quality);
            if (candidate.startsWith('data:image/')) {
              bestCandidate = candidate;
              if (candidate.length <= maxTargetChars) {
                resolve(candidate);
                return;
              }
            }
          } catch {
            // Try next compression step
          }
        }
      }

      if (bestCandidate && bestCandidate.length <= 545_000) {
        resolve(bestCandidate);
      } else if (rawDataUrl.length <= 545_000) {
        resolve(rawDataUrl);
      } else {
        reject(
          new Error(
            'Image file is too dense for cloud archive storage. Please choose a smaller image.'
          )
        );
      }
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}
