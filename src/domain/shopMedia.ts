import { sha256Hex } from '../crypto/trust';
import type { ListingCategory, MountainId, PillarId } from './pillarsFallbackTypes';

export type ShopDocCategory =
  | 'BUSINESS_LICENSE'
  | 'HEALTH_FOOD_PERMIT'
  | 'PRACTITIONER_CERTIFICATE'
  | 'ORGANIC_LAB_REPORT'
  | 'WARRANTY_ACCREDITATION';

export const SHOP_DOC_CATEGORY_LABELS: Record<ShopDocCategory, string> = {
  BUSINESS_LICENSE: 'Business / Trade License',
  HEALTH_FOOD_PERMIT: 'Health, Hygiene or Food Safety Permit',
  PRACTITIONER_CERTIFICATE: 'Practitioner / Technical Accreditation Certificate',
  ORGANIC_LAB_REPORT: 'Non-GMO / Organic / Soil / Lab Inspection Report',
  WARRANTY_ACCREDITATION: 'Engineering Sign-Off / Structural Warranty',
};

export interface VerifiedShopDocument {
  id: string;
  category: ShopDocCategory;
  title: string;
  issuerOrNumber: string;
  fileName: string;
  mimeType: string;
  previewDataUrl?: string; // Compressed image preview (if image or camera capture)
  sha256Digest: string;
  capturedVia: 'CAMERA' | 'FILE_UPLOAD';
  uploadedAtIso: string;
}

export interface ShopMediaBundle {
  merchantName: string;
  photos: string[]; // Compressed JPEG data URLs
  documents: VerifiedShopDocument[];
  updatedAtIso: string;
}

export interface SellerApplicationDraft {
  businessName: string;
  founderName: string;
  offeringTitle?: string;
  description?: string;
  houseVoucherCode: string;
  pillarId: PillarId;
  mountain: MountainId;
  category: ListingCategory;
  unitPriceUsd: number;
  storehousePledgePct: number;
  photos: string[];
  documents: VerifiedShopDocument[];
}

const SHOP_MEDIA_STORAGE_KEY = 'goshen-shop-media-vault-v1';

export function loadAllShopMedia(): Record<string, ShopMediaBundle> {
  try {
    const raw = localStorage.getItem(SHOP_MEDIA_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ShopMediaBundle>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getShopMedia(merchantName: string): ShopMediaBundle | null {
  const key = merchantName.trim().toLowerCase();
  if (!key) return null;
  const all = loadAllShopMedia();
  return all[key] ?? null;
}

export function saveShopMedia(bundle: ShopMediaBundle): void {
  const key = bundle.merchantName.trim().toLowerCase();
  if (!key) return;
  try {
    const all = loadAllShopMedia();
    all[key] = bundle;
    localStorage.setItem(SHOP_MEDIA_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage quota overflow on large galleries
  }
}

/**
 * Compresses any image File or Blob via an offscreen canvas into a crisp,
 * local-storage-friendly JPEG Data URL (max 880px dimension, 0.80 quality).
 */
export function compressImageFileToDataUrl(
  fileOrBlob: Blob,
  maxDim = 880,
  quality = 0.8,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        let { width, height } = img;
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
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(fileOrBlob);
  });
}

/**
 * Builds a VerifiedShopDocument from either an uploaded File (PDF / image)
 * or a live camera JPEG Data URL, computing an instant SHA-256 integrity hash.
 */
export async function processDocumentFile(input: {
  file: File;
  category: ShopDocCategory;
  title?: string;
  issuerOrNumber?: string;
  capturedVia?: 'CAMERA' | 'FILE_UPLOAD';
}): Promise<VerifiedShopDocument> {
  const { file, category } = input;
  const isImage = file.type.startsWith('image/');
  let previewDataUrl: string | undefined;
  let hashInput = `${file.name}|${file.size}|${file.lastModified}`;

  if (isImage) {
    previewDataUrl = await compressImageFileToDataUrl(file, 820, 0.78);
    hashInput = previewDataUrl;
  } else {
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf.slice(0, 65536));
    let sample = '';
    for (let i = 0; i < bytes.length; i++) {
      sample += String.fromCharCode(bytes[i]);
    }
    hashInput = `${file.name}|${file.size}|${sample}`;
  }

  return {
    id: `doc-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    category,
    title: input.title?.trim() || SHOP_DOC_CATEGORY_LABELS[category],
    issuerOrNumber: input.issuerOrNumber?.trim() || 'Verified Steward Filing',
    fileName: file.name,
    mimeType: file.type || 'application/octet-stream',
    previewDataUrl,
    sha256Digest: sha256Hex(hashInput),
    capturedVia: input.capturedVia ?? 'FILE_UPLOAD',
    uploadedAtIso: new Date().toISOString().slice(0, 10),
  };
}

export function buildDocumentFromCameraDataUrl(input: {
  dataUrl: string;
  category: ShopDocCategory;
  title?: string;
  issuerOrNumber?: string;
}): VerifiedShopDocument {
  return {
    id: `doc-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    category: input.category,
    title: input.title?.trim() || SHOP_DOC_CATEGORY_LABELS[input.category],
    issuerOrNumber: input.issuerOrNumber?.trim() || 'Camera Captured Original',
    fileName: `camera-${input.category.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.jpg`,
    mimeType: 'image/jpeg',
    previewDataUrl: input.dataUrl,
    sha256Digest: sha256Hex(input.dataUrl),
    capturedVia: 'CAMERA',
    uploadedAtIso: new Date().toISOString().slice(0, 10),
  };
}
