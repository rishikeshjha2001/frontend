export const DEFAULT_FALLBACK_PHOTO = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80';

/**
 * Robustly resolves any photo reference (full HTTPS URL, relative /uploads path, local asset, or array)
 * into a valid image URI with high-reliability CDN fallback.
 */
export function resolvePhotoUri(img?: any, fallback = DEFAULT_FALLBACK_PHOTO): string {
  if (!img) return fallback;
  if (Array.isArray(img)) {
    return img.length > 0 ? resolvePhotoUri(img[0], fallback) : fallback;
  }
  if (typeof img !== 'string') return fallback;
  const trimmed = img.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `https://happylokam.com${trimmed}`;
  }
  return `https://happylokam.com/${trimmed}`;
}
