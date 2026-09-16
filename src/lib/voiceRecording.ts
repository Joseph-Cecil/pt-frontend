/** Cross-browser MediaRecorder helpers for short speech notes. */

export const MAX_VOICE_SECONDS = 30;

/** Prefer Opus in WebM; Safari often needs MP4/AAC. */
export function pickRecorderMimeType(): string {
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/aac",
    "audio/ogg;codecs=opus",
  ];
  for (const type of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return "";
}

export function extensionForMime(mime: string): string {
  if (mime.includes("mp4") || mime.includes("aac") || mime.includes("m4a")) return "m4a";
  if (mime.includes("ogg")) return "ogg";
  return "webm";
}

/**
 * Speech-optimised bitrate. 16–24 kbps Opus keeps ~30s under ~100KB.
 * Safari AAC may land higher; Cloudinary still recompresses on upload.
 */
export function recorderOptions(mimeType: string): MediaRecorderOptions {
  const opts: MediaRecorderOptions = {
    audioBitsPerSecond: 16_000,
  };
  if (mimeType) opts.mimeType = mimeType;
  return opts;
}

export function formatVoiceTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}
