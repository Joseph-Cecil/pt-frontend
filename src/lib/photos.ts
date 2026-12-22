/**
 * Demo and seeded shops point at generic stock photos (steak plates, salad
 * bowls) that don't match a waakye joint or a gas spot. Vendors' own uploads
 * live on Cloudinary, so anything from a stock library is treated as "no
 * photo" and the branded placeholder shows instead.
 */
const STOCK_HOSTS = [
  "images.unsplash.com",
  "source.unsplash.com",
  "plus.unsplash.com",
  "images.pexels.com",
  "picsum.photos",
  "loremflickr.com",
  "via.placeholder.com",
  "placehold.co",
];

export function isStockPhoto(url?: string | null): boolean {
  if (!url) return false;
  try {
    const host = new URL(url, window.location.origin).hostname;
    return STOCK_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

/** The vendor's own photo, or undefined when it's missing or stock. */
export function realPhoto(url?: string | null): string | undefined {
  return url && !isStockPhoto(url) ? url : undefined;
}
