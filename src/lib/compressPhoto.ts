/**
 * Downscale a customer photo before upload so storage stays tiny:
 * max 1280px on the longest side, JPEG, quality stepped down until the
 * file is ≤ ~350KB. Only the resulting Cloudinary URL is ever stored.
 * Falls back to the original file when the browser cannot decode it
 * (e.g. iPhone HEIC) — the backend caps and recompresses server-side.
 */
export const MAX_PHOTO_DIMENSION = 1280;
const TARGET_BYTES = 350_000;
const QUALITY_STEPS = [0.78, 0.65, 0.52];

const canvasToBlob = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob | null>((resolve) =>
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", quality)
  );

export const compressPhotoFile = async (file: File): Promise<File> => {
  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    const longest = Math.max(width, height);
    if (longest === 0) return file;

    const scale = Math.min(1, MAX_PHOTO_DIMENSION / longest);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);

    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();

    let best: Blob | null = null;
    for (const quality of QUALITY_STEPS) {
      const blob = await canvasToBlob(canvas, quality);
      if (!blob) continue;
      best = blob;
      if (blob.size <= TARGET_BYTES) break;
    }
    if (!best) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
    return new File([best], `${baseName}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  }
};
