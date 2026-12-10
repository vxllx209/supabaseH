export function getSafeRedirect(rawRedirect: string | null, fallback = '/favoritos'): string {
  if (!rawRedirect) {
    return fallback;
  }
  if (!rawRedirect.startsWith('/') || rawRedirect.startsWith('//')) {
    return fallback;
  }
  return rawRedirect;
}
