/**
 * Resolve a compact responsive WebP thumbnail (`-sm.webp`) for local portfolio/avatar/certificate images.
 * Falls back to the original URL for external or non-WebP sources.
 */
export function getCompactThumbUrl(url?: string): string | undefined {
  if (!url) return url;
  if (
    (url.startsWith('/images/') || url.startsWith('/cert/')) &&
    url.endsWith('.webp') &&
    !url.endsWith('-sm.webp') &&
    !url.startsWith('/images/clouds/') &&
    !url.includes('lanyard-')
  ) {
    return url.slice(0, -5) + '-sm.webp';
  }
  return url;
}
