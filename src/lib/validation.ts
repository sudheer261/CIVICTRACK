export const LIMITS = {
  id: 64,
  uid: 128,
  name: 120,
  title: 160,
  shortTitle: 100,
  email: 180,
  phone: 40,
  address: 240,
  wardOrDept: 120,
  ward: 60,
  distance: 40,
  avatar: 100000,
  badgeText: 160,
  description: 2000,
  location: 240,
  date: 40,
  deadline: 64,
  instructions: 600,
  photo: 120000,
  ratingComment: 500,
  overdueBy: 80,
  commentText: 1000,
  notifTitle: 160,
  notifMessage: 600,
  activityAction: 240,
  timestamp: 60,
  roleLabel: 80,
  timelineCount: 12,
} as const;

export function clampText(value: string | undefined, maxLen: number, fallback = ''): string {
  const safe = (value ?? fallback).trim();
  return safe.length > maxLen ? safe.slice(0, maxLen) : safe;
}

export function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, LIMITS.id) || `id-${Date.now()}`;
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function isValidPhotoUrlOrDataUrl(value: string | undefined, maxLen: number): boolean {
  if (!value) return false;
  return value.length <= maxLen;
}

export function compressImageToDataUrl(
  file: File,
  maxDim = 480,
  quality = 0.55,
  maxChars: number = LIMITS.photo
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Invalid image file data.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.onload = () => {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas compression is unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        let q = quality;
        let dataUrl = canvas.toDataURL('image/jpeg', q);
        while (dataUrl.length > maxChars && q > 0.25) {
          q -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', q);
        }
        if (dataUrl.length > maxChars) {
          canvas.width = Math.max(1, Math.round(canvas.width * 0.65));
          canvas.height = Math.max(1, Math.round(canvas.height * 0.65));
          const ctx2 = canvas.getContext('2d');
          ctx2?.drawImage(img, 0, 0, canvas.width, canvas.height);
          dataUrl = canvas.toDataURL('image/jpeg', 0.45);
        }
        if (dataUrl.length > maxChars) {
          reject(new Error('Compressed image is still too large for Firestore storage.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val !== undefined) out[key] = val;
  }
  return out as Partial<T>;
}
