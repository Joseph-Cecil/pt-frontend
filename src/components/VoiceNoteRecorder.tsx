import { useEffect, useRef, useState } from "react";
import { Mic, Square, RotateCcw, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { uploadStaticMedia } from "@/api/StaticOrderApi";
import {
  MAX_VOICE_SECONDS,
  extensionForMime,
  formatVoiceTime,
  pickRecorderMimeType,
  recorderOptions,
} from "@/lib/voiceRecording";
import { cn } from "@/lib/utils";

type Props = {
  value: string | null;
  onChange: (url: string | null) => void;
  className?: string;
};

/**
 * Record → review locally → confirm upload (or redo).
 * Mongo only ever stores the Cloudinary URL after confirm.
 */
const VoiceNoteRecorder = ({ value, onChange, className }: Props) => {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [draftUrl, setDraftUrl] = useState<string | null>(null);
  const [draftBlob, setDraftBlob] = useState<Blob | null>(null);
  const [uploading, setUploading] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef(0);

  const clearTimer = () => {
    if (timerRef.current != null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const stopTracks = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const revokeDraft = () => {
    if (draftUrl) URL.revokeObjectURL(draftUrl);
    setDraftUrl(null);
    setDraftBlob(null);
  };

  useEffect(() => {
    return () => {
      clearTimer();
      stopTracks();
      if (draftUrl) URL.revokeObjectURL(draftUrl);
      recorderRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cleanup on unmount only
  }, []);

  const finishRecording = (rec: MediaRecorder, stream: MediaStream) => {
    clearTimer();
    setRecording(false);
    stream.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    const mime = rec.mimeType || "audio/webm";
    const blob = new Blob(chunksRef.current, { type: mime });
    chunksRef.current = [];
    if (blob.size < 200) {
      toast.error("Voice note too short — try again");
      return;
    }
    const url = URL.createObjectURL(blob);
    setDraftBlob(blob);
    setDraftUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
  };

  const startRecording = async () => {
    if (typeof MediaRecorder === "undefined") {
      toast.error("This browser cannot record voice notes");
      return;
    }
    try {
      onChange(null);
      revokeDraft();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          channelCount: 1,
        },
      });
      streamRef.current = stream;
      const mimeType = pickRecorderMimeType();
      const rec = mimeType
        ? new MediaRecorder(stream, recorderOptions(mimeType))
        : new MediaRecorder(stream, { audioBitsPerSecond: 16_000 });
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) chunksRef.current.push(e.data);
      };
      rec.onstop = () => finishRecording(rec, stream);
      rec.onerror = () => {
        toast.error("Recording failed");
        clearTimer();
        setRecording(false);
        stopTracks();
      };
      recorderRef.current = rec;
      rec.start(250);
      startedAtRef.current = Date.now();
      setElapsed(0);
      setRecording(true);
      timerRef.current = window.setInterval(() => {
        const secs = (Date.now() - startedAtRef.current) / 1000;
        setElapsed(secs);
        if (secs >= MAX_VOICE_SECONDS) {
          stopRecording();
        }
      }, 200);
    } catch {
      toast.error("Allow microphone access to record a voice note");
    }
  };

  const stopRecording = () => {
    const rec = recorderRef.current;
    if (!rec || rec.state === "inactive") {
      setRecording(false);
      clearTimer();
      stopTracks();
      return;
    }
    try {
      rec.stop();
    } catch {
      setRecording(false);
      clearTimer();
      stopTracks();
    }
  };

  const confirmUpload = async () => {
    if (!draftBlob) return;
    setUploading(true);
    try {
      const mime = draftBlob.type || "audio/webm";
      const file = new File([draftBlob], `voice-note.${extensionForMime(mime)}`, {
        type: mime,
      });
      const { url } = await uploadStaticMedia(file);
      onChange(url);
      revokeDraft();
      toast.success("Voice note ready");
    } catch {
      toast.error("Could not save voice note — try again");
    } finally {
      setUploading(false);
    }
  };

  const redo = () => {
    onChange(null);
    revokeDraft();
    void startRecording();
  };

  const clearAttached = () => {
    onChange(null);
    revokeDraft();
  };

  if (value && !draftUrl && !recording) {
    return (
      <div className={cn("rounded-[4px] border border-divider bg-white p-3", className)}>
        <p className="text-xs uppercase tracking-[0.14em] text-gold-deep">Voice note attached</p>
        <audio src={value} controls preload="metadata" className="mt-2 w-full" />
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={clearAttached}
            className="text-sm text-ink/60 underline"
          >
            Remove
          </button>
          <button
            type="button"
            onClick={() => void startRecording()}
            className="text-sm text-gold-deep underline"
          >
            Record again
          </button>
        </div>
      </div>
    );
  }

  if (draftUrl && !recording) {
    return (
      <div className={cn("rounded-[4px] border border-gold/50 bg-white p-3", className)}>
        <p className="text-xs uppercase tracking-[0.14em] text-gold-deep">Review your note</p>
        <p className="mt-1 text-sm text-ink/70">Listen. Send am if e correct, or redo.</p>
        <audio src={draftUrl} controls preload="metadata" className="mt-2 w-full" autoPlay={false} />
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => void confirmUpload()}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[4px] border border-gold font-heading text-sm font-semibold text-gold-deep disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Check className="size-4" aria-hidden />
            )}
            {uploading ? "Saving…" : "Use this"}
          </button>
          <button
            type="button"
            disabled={uploading}
            onClick={redo}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[4px] border border-divider font-heading text-sm"
          >
            <RotateCcw className="size-4" aria-hidden />
            Redo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <button
        type="button"
        onClick={recording ? stopRecording : () => void startRecording()}
        className={cn(
          "inline-flex h-11 items-center gap-2 rounded-[4px] border px-3 font-heading text-sm font-semibold",
          recording
            ? "border-ink bg-ink text-paper"
            : "border-gold text-gold-deep"
        )}
        aria-pressed={recording}
      >
        {recording ? (
          <Square className="size-4" aria-hidden />
        ) : (
          <Mic className="size-4" aria-hidden />
        )}
        {recording ? "Stop" : "Voice note"}
      </button>
      {recording && (
        <span className="tabular-nums text-sm text-ink/70" aria-live="polite">
          {formatVoiceTime(elapsed)} / {formatVoiceTime(MAX_VOICE_SECONDS)}
        </span>
      )}
      {recording && (
        <span className="text-xs text-ink/55">Max {MAX_VOICE_SECONDS}s</span>
      )}
    </div>
  );
};

export default VoiceNoteRecorder;
