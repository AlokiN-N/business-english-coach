import type { FaceGeometry } from './avatar/geometry';
import { computeFaceGeometry } from './avatar/geometry';

export interface CustomAvatarData {
  /** Data URL of the normalized JPEG portrait used by the avatar engine */
  imageDataUrl: string;
  geometry: FaceGeometry;
}

let landmarkerPromise: Promise<import('@mediapipe/tasks-vision').FaceLandmarker> | null = null;

function getBaseUrl(): string {
  const b = import.meta.env.BASE_URL || '/';
  return b.endsWith('/') ? b : `${b}/`;
}

export function loadFaceLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = import('@mediapipe/tasks-vision').then(async ({ FilesetResolver, FaceLandmarker }) => {
      const base = getBaseUrl();
      const vision = await FilesetResolver.forVisionTasks(`${base}mediapipe/wasm`);
      try {
        return await FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: `${base}mediapipe/face_landmarker.task`, delegate: 'GPU' },
          runningMode: 'IMAGE',
          numFaces: 1,
        });
      } catch {
        return await FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: `${base}mediapipe/face_landmarker.task` },
          runningMode: 'IMAGE',
          numFaces: 1,
        });
      }
    }).catch((err) => {
      landmarkerPromise = null;
      throw err;
    });
  }
  return landmarkerPromise;
}

export function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Не удалось открыть изображение.'));
    img.src = src;
  });
}

export async function processCustomAvatarFile(file: File): Promise<CustomAvatarData> {
  const objUrl = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(objUrl);
    return await computeCustomFromImage(img);
  } finally {
    URL.revokeObjectURL(objUrl);
  }
}

export async function computeCustomFromImage(img: HTMLImageElement): Promise<CustomAvatarData> {
  const maxDim = 1200;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
  const w = Math.max(64, Math.round((img.naturalWidth || img.width) * scale));
  const h = Math.max(64, Math.round((img.naturalHeight || img.height) * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Не удалось обработать изображение в браузере.');
  ctx.fillStyle = '#F6F5F1';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const landmarker = await loadFaceLandmarker();
  const result = landmarker.detect(canvas);
  const face = result?.faceLandmarks?.[0];
  if (!face || face.length < 400) {
    throw new Error(
      'На фото не удалось распознать лицо. Загрузите анфасное портретное фото при хорошем освещении, чтобы лицо, рот и глаза были хорошо видны.',
    );
  }
  const geometry = computeFaceGeometry(face, w, h);
  const imageDataUrl = canvas.toDataURL('image/jpeg', 0.88);
  return { imageDataUrl, geometry };
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, b64] = dataUrl.split(',');
  const mime = /data:([^;]+)/.exec(header)?.[1] || 'image/jpeg';
  const bin = atob(b64 || '');
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

const DB_NAME = 'emma-custom-avatar-db';
const STORE = 'files';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB error'));
  });
}

export async function saveCustomAvatarData(data: CustomAvatarData): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(data, 'avatar');
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function loadCustomAvatarData(): Promise<CustomAvatarData | null> {
  try {
    if (typeof indexedDB === 'undefined') return null;
    const db = await openDb();
    return await new Promise<CustomAvatarData | null>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get('avatar');
      req.onsuccess = () => {
        db.close();
        resolve((req.result as CustomAvatarData | undefined) || null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return null;
  }
}

export async function clearCustomAvatarData(): Promise<void> {
  try {
    if (typeof indexedDB === 'undefined') return;
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete('avatar');
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // ignore
  }
}
