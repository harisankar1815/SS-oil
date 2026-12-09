import { API_BASE_URL } from './api';

export interface UploadResult {
  url: string;
  provider: 'cloudinary' | 'local';
}

/**
 * Attempts to upload a base64/dataURL image to Cloudinary via the backend API.
 * Falls back gracefully to the local DataURL if Cloudinary is not yet configured.
 */
export async function uploadImageDataUrl(
  dataUrl: string,
  folder = 'ss-oil'
): Promise<UploadResult> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/upload/image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: dataUrl, folder }),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.success && typeof json.url === 'string' && json.url.startsWith('http')) {
        return { url: json.url, provider: 'cloudinary' };
      }
    }
  } catch (err) {
    console.warn('Cloudinary upload unavailable, using local image fallback:', err);
  }
  return { url: dataUrl, provider: 'local' };
}
