import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { toast } from "sonner";
import {
  AlertCircle,
  Bike,
  Camera,
  Check,
  MapPin,
  Receipt,
  Search,
  ShoppingBasket,
  Store,
} from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import {
  respondStaticQuote,
  uploadStaticMedia,
  useCreateStaticOrder,
} from "@/api/StaticOrderApi";
import { apiFetch } from "@/api/apiFetch";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import FallbackImage from "@/components/FallbackImage";
import StatusPill from "@/components/StatusPill";
import { cn } from "@/lib/utils";
import { CONTENT_GRID, PAGE_FRAME, STICKY_ASIDE } from "@/components/layout/PageContainer";
import { ServiceHelpCard } from "@/components/service/ServiceUi";
import VoiceNoteRecorder from "@/components/VoiceNoteRecorder";
import StaticOrderPhotos from "@/components/StaticOrderPhotos";
import { compressPhotoFile } from "@/lib/compressPhoto";
import { useDeliveryConfig } from "@/api/DeliveryConfigApi";

const inputClass =
  "mt-2 h-12 w-full rounded-xl border-2 border-ago-line bg-white px-3.5 text-base text-ago-ink outline-none transition-[border-color,box-shadow] placeholder:text-ago-muted focus:border-ago-green focus:ring-4 focus:ring-ago-green-tint";
const labelClass = "block text-sm font-bold";
const cardClass = "rounded-[22px] border border-ago-line bg-white p-5 lg:p-6";
const redButton =
  "flex h-12 w-full items-center justify-center rounded-xl bg-ago-red text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.97] disabled:opacity-50";

const StepHeading = ({ n, children }: { n: number; children: React.ReactNode }) => (
  <h2 className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-[-0.02em]">
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ago-ink font-friendly text-sm font-bold text-ago-sun">
      {n}
    </span>
    {children}
  </h2>
);

type SubmitResult =
  | { ok: true; trackingId: string; _id: string }
  | { ok: false; message: string };

export default function StaticDelivery() {
  const location = useLocation();
  const { user } = useAuth();
  const { createStaticOrder } = useCreateStaticOrder();
  const { data: feeConfig } = useDeliveryConfig();
  const staticDeliveryFee = feeConfig?.staticDeliveryFeeGhs ?? 8;
  const staticShoppingFee = feeConfig?.staticShoppingFeeGhs ?? 10;
  const params = new URLSearchParams(location.search);

  const [tab, setTab] = useState(params.get("code") || params.get("phone") ? "track" : "create");
  const [list, setList] = useState(params.get("q") || "");
  const [name, setName] = useState(user?.name || "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || "");
  const [buyFrom, setBuyFrom] = useState("");
  const [deliverTo, setDeliverTo] = useState("");
  const [notes, setNotes] = useState("");
  const [voiceNoteUrl, setVoiceNoteUrl] = useState<string | null>(null);
  const [voiceNotePublicId, setVoiceNotePublicId] = useState<string | null>(null);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [photoPublicIds, setPhotoPublicIds] = useState<string[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null);
  const resultRef = useFocusTrap<HTMLDivElement>(Boolean(submitResult), () =>
    setSubmitResult(null)
  );

  const [code, setCode] = useState(params.get("code") || "");
  const [tracked, setTracked] = useState<any | null>(null);
  const [tracking, setTracking] = useState(false);

  useEffect(() => {
    if (params.get("code")) {
      setTab("track");
      void track(params.get("code") || "");
    }
  }, []);

  const resetForm = () => {
    setList("");
    setBuyFrom("");
    setDeliverTo("");
    setNotes("");
    setVoiceNoteUrl(null);
    setVoiceNotePublicId(null);
    setPhotoUrls([]);
    setPhotoPublicIds([]);
    if (!user?.name) setName("");
    if (!user?.phoneNumber) setPhoneNumber("");
  };

  const track = async (trackingCode = code) => {
    if (!trackingCode.trim()) {
      toast.error("Enter your tracking code");
      return;
    }
    setTracking(true);
    try {
      const res = await apiFetch(
        `/api/make-request/track?trackingId=${encodeURIComponent(trackingCode.trim())}`
      );
      if (res.status === 404) {
        setTracked(null);
        toast.info("No request with that code");
        return;
      }
      if (!res.ok) throw new Error("Track failed");
      setTracked(await res.json());
    } catch {
      toast.error("Could not track that request");
    } finally {
      setTracking(false);
    }
  };

  const onPhoto = async (file?: File) => {
    if (!file) return;
    setUploadingPhoto(true);
    try {
      // Shrink first (max 1280px JPEG) so storage stays tiny; only the
      // resulting URL + public id are saved server-side.
      const compressed = await compressPhotoFile(file);
      const { url, publicId } = await uploadStaticMedia(compressed);
      setPhotoUrls((prev) => [...prev, url].slice(0, 5));
      if (publicId) {
        setPhotoPublicIds((prev) => [...prev, publicId].slice(0, 5));
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not upload photo");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const removePhoto = (index: number) => {
    setPhotoUrls((prev) => prev.filter((_, i) => i !== index));
    setPhotoPublicIds((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phoneNumber.trim() || !deliverTo.trim()) {
      toast.error("Name, WhatsApp number, and deliver-to are required");
      return;
    }
    if (!list.trim() && !voiceNoteUrl && photoUrls.length === 0) {
      toast.error("Type what to buy, leave a voice note, or add a photo");
      return;
    }
    setSubmitting(true);
    try {
      const response = await createStaticOrder({
        staticOrder:
          list.trim() ||
          (voiceNoteUrl
            ? "(Voice note — listen to recording)"
            : "(Photo — see attached pictures)"),
        name: name.trim(),
        phoneNumber: String(phoneNumber).trim(),
        location: buyFrom.trim(),
        deliveryLocation: deliverTo.trim(),
        additionalInfo: notes.trim(),
        voiceNoteUrl,
        voiceNotePublicId,
        photoUrls,
        photoPublicIds,
      });
      setSubmitResult({
        ok: true,
        trackingId: response.trackingId,
        _id: response._id,
      });
      setCode(response.trackingId);
      resetForm();
    } catch (err) {
      setSubmitResult({
        ok: false,
        message: err instanceof Error ? err.message : "Failed to send request",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const replyQuote = async (accept: boolean) => {
    if (!tracked?._id) return;
    try {
      const next = await respondStaticQuote(tracked._id, accept, tracked.trackingId);
      setTracked(next);
      toast.success(accept ? "Quote accepted" : "Quote declined");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not reply");
    }
  };

  return (
    <div className="w-full flex-1 bg-white font-friendly text-ago-ink">
      <div className={cn(PAGE_FRAME, "pb-12 pt-3")}>
        {/* Hero */}
        <section className="grid items-center gap-5 rounded-[28px] bg-ago-green p-5 text-white sm:grid-cols-[1fr_auto] sm:p-8 lg:rounded-[32px] lg:p-10">
          <div>
            <span className="inline-block rounded-full bg-ago-sun px-3 py-1 text-xs font-bold text-ago-ink sm:text-sm">
              Send a rider
            </span>
            <h1 className="mt-3 text-balance font-display text-[38px] font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-5xl">
              Type am, <span className="text-ago-sun">we go buy am.</span>
            </h1>
            <p className="mt-3 max-w-md text-pretty text-[15px] leading-relaxed sm:text-base">
              Type your list or leave a short voice note. The rider buys with their own money —
              you see the receipt before you pay.
            </p>
          </div>
          <div className="hidden h-44 w-40 overflow-hidden rounded-3xl sm:block">
            <FallbackImage
              srcs={["/home/services/rider.webp"]}
              className="size-full object-cover"
              fallback={
                <div className="flex size-full items-center justify-center bg-ago-green-soft">
                  <Bike className="size-12" strokeWidth={1.5} aria-hidden />
                </div>
              }
            />
          </div>
        </section>

        <div className={cn(CONTENT_GRID, "lg:mt-2")}>
          <div className="min-w-0">
        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Send a rider"
          className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-ago-sand p-1"
        >
          {(["create", "track"] as const).map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={cn(
                "h-11 rounded-full text-[15px] transition-colors",
                tab === id ? "bg-white font-bold text-ago-ink shadow-sm" : "font-medium text-ago-muted hover:text-ago-ink"
              )}
            >
              {id === "create" ? "New request" : "Track a request"}
            </button>
          ))}
        </div>

        {tab === "create" ? (
          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            {/* 1. What */}
            <section className={cardClass}>
              <StepHeading n={1}>What should we buy?</StepHeading>
              <label className="mt-4 block">
                <span className="sr-only">Your shopping list</span>
                <textarea
                  value={list}
                  onChange={(e) => setList(e.target.value)}
                  rows={4}
                  className={cn(inputClass, "mt-0 h-auto py-3")}
                  placeholder="2 Milo, 1 bread, small tomatoes… (or use voice)"
                />
              </label>

              <div className="mt-4">
                <p className="mb-2 text-sm font-bold">Or say it</p>
                <VoiceNoteRecorder
                  value={voiceNoteUrl}
                  onChange={(url, publicId) => {
                    setVoiceNoteUrl(url);
                    setVoiceNotePublicId(publicId ?? null);
                  }}
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {photoUrls.map((url, index) => (
                  <div key={url} className="group relative size-14 overflow-hidden rounded-xl">
                    <FallbackImage
                      srcs={[url]}
                      alt="Attached photo"
                      className="size-full object-cover"
                      fallback={<div className="size-full bg-ago-sand" />}
                    />
                    <button
                      type="button"
                      aria-label="Remove photo"
                      onClick={() => removePhoto(index)}
                      className="absolute right-0.5 top-0.5 flex size-5 items-center justify-center rounded-full bg-ago-ink/70 text-[11px] font-bold text-white"
                    >
                      ×
                    </button>
                  </div>
                ))}
                {photoUrls.length < 5 && (
                  <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-ago-sand px-4 text-sm font-bold transition-colors focus-within:ring-4 focus-within:ring-ago-sun hover:bg-ago-green-tint">
                    <Camera className="size-4" aria-hidden />
                    {uploadingPhoto
                      ? "Uploading…"
                      : photoUrls.length
                        ? "Add another photo"
                        : "Add a photo"}
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      disabled={uploadingPhoto}
                      onChange={(e) => void onPhoto(e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>
              <p className="mt-2 text-xs text-ago-muted">
                Photos and voice notes are stored securely for 3 days, then automatically deleted.
              </p>
            </section>

            {/* 2. Where */}
            <section className={cardClass}>
              <StepHeading n={2}>Where?</StepHeading>
              <div className="mt-4 space-y-4">
                <label className={labelClass}>
                  <span className="flex items-center gap-1.5">
                    <Store className="size-4 text-ago-green" aria-hidden />
                    Buy from <span className="font-medium text-ago-muted">(optional)</span>
                  </span>
                  <input
                    value={buyFrom}
                    onChange={(e) => setBuyFrom(e.target.value)}
                    className={inputClass}
                    placeholder="Madina market, or any shop"
                  />
                </label>
                <label className={labelClass}>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="size-4 text-ago-green" aria-hidden />
                    Deliver to
                  </span>
                  <input
                    value={deliverTo}
                    onChange={(e) => setDeliverTo(e.target.value)}
                    className={inputClass}
                    placeholder="House number, street, landmark"
                    required
                  />
                </label>
              </div>
            </section>

            {/* 3. Who */}
            <section className={cardClass}>
              <StepHeading n={3}>Your details</StepHeading>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  Your name
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                    autoComplete="name"
                    required
                  />
                </label>
                <label className={labelClass}>
                  WhatsApp number
                  <input
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className={inputClass}
                    inputMode="tel"
                    autoComplete="tel"
                    required
                  />
                </label>
                <label className={cn(labelClass, "sm:col-span-2")}>
                  Note for rider <span className="font-medium text-ago-muted">(optional)</span>
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className={inputClass}
                    placeholder="Call when you reach the gate"
                  />
                </label>
              </div>
            </section>

            {/* Money */}
            <section className="rounded-[22px] bg-ago-sun p-5 lg:p-6">
              <h2 className="flex items-center gap-2 font-display text-xl font-extrabold tracking-[-0.02em]">
                <Receipt className="size-5" aria-hidden />
                How the money work
              </h2>
              <ul className="mt-3 space-y-2 text-[15px]">
                <li className="flex items-start gap-2.5">
                  <ShoppingBasket className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>
                    Shopping fee about <strong className="tabular-nums">₵{staticShoppingFee.toFixed(2)}</strong> — estimate
                    only, until we quote you.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Bike className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>
                    Delivery <strong className="tabular-nums">₵{staticDeliveryFee.toFixed(2)}</strong> in North Accra.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Receipt className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>Goods cost is added when the rider buys. Receipt before you pay.</span>
                </li>
              </ul>
            </section>

            <button type="submit" disabled={submitting} className={redButton}>
              {submitting ? "Sending…" : "Send a rider"}
            </button>
          </form>
        ) : (
          <div className="mt-5 space-y-4">
            <section className={cardClass}>
              <label className={labelClass} htmlFor="track-code">
                Tracking code
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="track-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void track();
                  }}
                  className={cn(inputClass, "mt-0 font-mono uppercase tracking-[0.08em]")}
                  placeholder="REQ-…"
                />
                <button
                  type="button"
                  onClick={() => void track()}
                  disabled={tracking}
                  className="flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-ago-red px-5 text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.96] disabled:opacity-50"
                >
                  <Search className="size-4" aria-hidden />
                  {tracking ? "Looking…" : "Track"}
                </button>
              </div>
            </section>

            {tracked && (
              <section className={cardClass}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-sm font-bold text-ago-muted">{tracked.trackingId}</p>
                  <StatusPill status={String(tracked.status || "pending")} className="text-sm" />
                </div>
                <p className="mt-3 whitespace-pre-line text-[15px]">{tracked.staticOrder}</p>
                {tracked.voiceNoteUrl && (
                  <div className="mt-4">
                    <p className="text-sm font-bold">Voice note</p>
                    <audio
                      src={tracked.voiceNoteUrl}
                      controls
                      preload="metadata"
                      className="mt-2 w-full"
                    />
                  </div>
                )}
                <StaticOrderPhotos photoUrls={tracked.photoUrls} className="mt-4" />
                {tracked.mediaExpiresAt &&
                  new Date(tracked.mediaExpiresAt).getTime() > Date.now() && (
                    <p className="mt-3 text-xs text-ago-muted">
                      Photos and voice notes are kept until{" "}
                      {new Date(tracked.mediaExpiresAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                      })}
                      , then automatically deleted.
                    </p>
                  )}
                {tracked.quote?.status === "sent" && (
                  <div className="mt-5 rounded-2xl bg-ago-sun-tint p-4">
                    <p className="text-sm font-bold uppercase tracking-[0.08em] text-ago-sun-deep">
                      Your quote
                    </p>
                    <p className="mt-1 font-display text-4xl font-extrabold tabular-nums tracking-[-0.02em]">
                      ₵{Number(tracked.quote.totalGhs).toFixed(2)}
                    </p>
                    <dl className="mt-3 space-y-1.5 text-[15px]">
                      <div className="flex justify-between tabular-nums">
                        <dt>Goods</dt>
                        <dd>₵{Number(tracked.quote.goodsEstimateGhs).toFixed(2)}</dd>
                      </div>
                      <div className="flex justify-between tabular-nums">
                        <dt>Shopping</dt>
                        <dd>₵{Number(tracked.quote.shoppingFeeGhs).toFixed(2)}</dd>
                      </div>
                      <div className="flex justify-between tabular-nums">
                        <dt>Delivery</dt>
                        <dd>₵{Number(tracked.quote.deliveryFeeGhs).toFixed(2)}</dd>
                      </div>
                    </dl>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => void replyQuote(true)}
                        className="h-12 flex-1 rounded-xl bg-ago-red text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.97]"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => void replyQuote(false)}
                        className="h-12 flex-1 rounded-xl border border-ago-ink bg-white text-[15px] font-bold text-ago-ink hover:bg-ago-sun"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                )}
                {tracked.quote?.status && tracked.quote.status !== "sent" && (
                  <p className="mt-4 flex items-center gap-2 text-sm">
                    Quote <StatusPill status={String(tracked.quote.status)} />
                  </p>
                )}
              </section>
            )}
          </div>
        )}
          </div>
          <aside className={cn("hidden lg:mt-5 lg:block", STICKY_ASIDE)}>
            <ServiceHelpCard />
          </aside>
        </div>
      </div>

      {submitResult && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onClick={() => setSubmitResult(null)}
        >
          <div
            ref={resultRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-result-title"
            className="w-full max-w-sm rounded-[28px] bg-white p-6 text-center font-friendly text-ago-ink"
            onClick={(e) => e.stopPropagation()}
          >
            {submitResult.ok === true ? (
              <>
                <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-ago-sun text-ago-green-deep motion-safe:animate-[ago-pop_500ms_cubic-bezier(0.2,0,0,1.4)_both]">
                  <Check className="size-8" strokeWidth={3} aria-hidden />
                </span>
                <h2
                  id="request-result-title"
                  className="mt-4 font-display text-[30px] font-extrabold tracking-[-0.03em]"
                >
                  We don hear you.
                </h2>
                <p className="mx-auto mt-3 inline-flex flex-col items-center rounded-2xl border-2 border-dashed border-ago-line px-5 py-2">
                  <span className="text-xs font-bold uppercase tracking-[0.08em] text-ago-muted">
                    Tracking code
                  </span>
                  <span className="font-mono text-lg font-bold">{submitResult.trackingId}</span>
                </p>
                <p className="mt-3 text-[15px] text-ago-muted">
                  Keep this code. We go send a quote before the rider buys. If you left a voice
                  note, the rider can play it when assigned.
                </p>
                <button
                  type="button"
                  className={cn(redButton, "mt-5")}
                  onClick={() => {
                    const id = submitResult.trackingId;
                    setSubmitResult(null);
                    setTab("track");
                    setCode(id);
                    void track(id);
                  }}
                >
                  Track it
                </button>
                <Link
                  to="/"
                  className="mt-1 flex h-11 items-center justify-center text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
                >
                  Back home
                </Link>
              </>
            ) : (
              <>
                <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-ago-red-tint text-ago-red-deep">
                  <AlertCircle className="size-8" aria-hidden />
                </span>
                <h2
                  id="request-result-title"
                  className="mt-4 font-display text-[30px] font-extrabold tracking-[-0.03em]"
                >
                  Request not sent
                </h2>
                <p className="mt-2 text-[15px] font-bold text-ago-red-deep">{submitResult.message}</p>
                <p className="mt-2 text-[15px] text-ago-muted">
                  Check your connection and try again. Your voice note is still attached if you
                  saved one.
                </p>
                <button
                  type="button"
                  className={cn(redButton, "mt-5")}
                  onClick={() => setSubmitResult(null)}
                >
                  Try again
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
