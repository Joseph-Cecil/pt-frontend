import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { Camera } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import {
  respondStaticQuote,
  uploadStaticMedia,
  useCreateStaticOrder,
} from "@/api/StaticOrderApi";
import { apiFetch } from "@/api/apiFetch";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import PlateImage from "@/components/ui/PlateImage";
import VoiceNoteRecorder from "@/components/VoiceNoteRecorder";
import { useDeliveryConfig } from "@/api/DeliveryConfigApi";

const inputClass =
  "mt-1 h-11 w-full rounded-[4px] border border-divider bg-white px-3 text-ink outline-none focus-visible:ring-2 focus-visible:ring-gold";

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
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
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
    setPhotoUrls([]);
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
    try {
      const { url } = await uploadStaticMedia(file);
      setPhotoUrls((prev) => [...prev, url].slice(0, 5));
    } catch {
      toast.error("Could not upload photo");
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phoneNumber.trim() || !deliverTo.trim()) {
      toast.error("Name, WhatsApp number, and deliver-to are required");
      return;
    }
    if (!list.trim() && !voiceNoteUrl) {
      toast.error("Type what to buy, or leave a voice note");
      return;
    }
    setSubmitting(true);
    try {
      const response = await createStaticOrder({
        staticOrder: list.trim() || "(Voice note — listen to recording)",
        name: name.trim(),
        phoneNumber: String(phoneNumber).trim(),
        location: buyFrom.trim(),
        deliveryLocation: deliverTo.trim(),
        additionalInfo: notes.trim(),
        voiceNoteUrl,
        photoUrls,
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
    <div className="bg-paper px-0 py-2 text-ink sm:py-4">
      <div className="mx-auto max-w-xl">
        <PlateImage kind="parcel" alt="Send a rider" className="mb-6 h-36 w-full" />
        <p className="kicker">Send a rider</p>
        <h1 className="font-heading text-3xl font-semibold text-balance">
          Type am, we go buy am.
        </h1>
        <p className="mt-2 text-pretty text-sm text-ink/70">
          Type your list or leave a short voice note (max 30 seconds). Rider buys with their own
          money — you see the receipt before you pay.
        </p>

        <div className="mt-6 grid grid-cols-2 border-y border-divider">
          {(["create", "track"] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`h-11 font-heading font-semibold ${
                tab === id ? "border-b-2 border-gold text-gold-deep" : "text-ink/55"
              }`}
            >
              {id === "create" ? "New request" : "Track"}
            </button>
          ))}
        </div>

        {tab === "create" ? (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <label className="block text-sm">
              What should we buy?
              <textarea
                value={list}
                onChange={(e) => setList(e.target.value)}
                rows={4}
                className={`${inputClass} h-auto py-2`}
                placeholder="2 Milo, 1 bread, small tomatoes… (or use voice)"
              />
            </label>

            <div className="space-y-2">
              <p className="text-sm">Or say it</p>
              <VoiceNoteRecorder value={voiceNoteUrl} onChange={setVoiceNoteUrl} />
            </div>

            <div className="flex flex-wrap gap-2">
              <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-[4px] border border-gold px-3 font-heading text-sm font-semibold text-gold-deep">
                <Camera className="size-4" aria-hidden />
                Photo
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => void onPhoto(e.target.files?.[0])}
                />
              </label>
              {photoUrls.length > 0 && (
                <span className="self-center text-xs text-ink/60">{photoUrls.length} photo(s)</span>
              )}
            </div>
            <label className="block text-sm">
              Buy from (optional)
              <input
                value={buyFrom}
                onChange={(e) => setBuyFrom(e.target.value)}
                className={inputClass}
                placeholder="Madina market, or any shop"
              />
            </label>
            <label className="block text-sm">
              Deliver to
              <input
                value={deliverTo}
                onChange={(e) => setDeliverTo(e.target.value)}
                className={inputClass}
                required
              />
            </label>
            <label className="block text-sm">
              Your name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                required
              />
            </label>
            <label className="block text-sm">
              WhatsApp number
              <input
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className={inputClass}
                inputMode="tel"
                required
              />
            </label>
            <label className="block text-sm">
              Note for rider
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={inputClass}
              />
            </label>

            <div className="rounded-[4px] border border-divider bg-white p-4 text-sm">
              <p className="font-heading font-semibold">How the money work</p>
              <ul className="mt-2 space-y-1 text-ink/75">
                <li>Shopping fee about ₵{staticShoppingFee.toFixed(2)} — estimate only, until we quote you.</li>
                <li>Delivery ₵{staticDeliveryFee.toFixed(2)} in North Accra.</li>
                <li>Goods cost is added when the rider buys. Receipt before you pay.</li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep disabled:opacity-50"
            >
              {submitting ? "Sending…" : "Send a rider"}
            </button>
          </form>
        ) : (
          <div className="mt-6 space-y-4">
            <label className="block text-sm">
              Tracking code
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={inputClass}
                placeholder="REQ-…"
              />
            </label>
            <button
              type="button"
              onClick={() => void track()}
              disabled={tracking}
              className="flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep"
            >
              {tracking ? "Looking…" : "Track"}
            </button>
            {tracked && (
              <div className="rounded-[4px] border border-divider bg-white p-4">
                <p className="font-mono text-xs text-ink/55">{tracked.trackingId}</p>
                <p className="mt-1 font-heading text-xl font-semibold capitalize">
                  {tracked.status}
                </p>
                <p className="mt-2 text-sm">{tracked.staticOrder}</p>
                {tracked.voiceNoteUrl && (
                  <div className="mt-3">
                    <p className="text-xs uppercase tracking-[0.14em] text-gold-deep">Voice note</p>
                    <audio
                      src={tracked.voiceNoteUrl}
                      controls
                      preload="metadata"
                      className="mt-1 w-full"
                    />
                  </div>
                )}
                {tracked.quote?.status === "sent" && (
                  <div className="mt-4 border-t border-divider pt-3">
                    <p className="text-sm">
                      Quote ₵{Number(tracked.quote.totalGhs).toFixed(2)} (goods ₵
                      {Number(tracked.quote.goodsEstimateGhs).toFixed(2)} + shop ₵
                      {Number(tracked.quote.shoppingFeeGhs).toFixed(2)} + delivery ₵
                      {Number(tracked.quote.deliveryFeeGhs).toFixed(2)})
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => void replyQuote(true)}
                        className="h-11 flex-1 rounded-[4px] border border-gold font-heading font-semibold text-gold-deep"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => void replyQuote(false)}
                        className="h-11 flex-1 rounded-[4px] border border-divider font-heading"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                )}
                {tracked.quote?.status && tracked.quote.status !== "sent" && (
                  <p className="mt-3 text-sm capitalize text-gold-deep">
                    Quote {tracked.quote.status}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {submitResult && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          role="presentation"
          onClick={() => setSubmitResult(null)}
        >
          <div
            ref={resultRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-result-title"
            className="w-full max-w-sm rounded-[4px] border border-divider bg-paper p-5"
            onClick={(e) => e.stopPropagation()}
          >
            {submitResult.ok === true ? (
              <>
                <p className="kicker">Request in</p>
                <h2 id="request-result-title" className="font-heading text-2xl font-semibold">
                  We don hear you.
                </h2>
                <p className="mt-2 font-mono text-sm">{submitResult.trackingId}</p>
                <p className="mt-2 text-sm text-ink/70">
                  Keep this code. We go send a quote before the rider buys. If you left a voice
                  note, the rider can play it when assigned.
                </p>
                <button
                  type="button"
                  className="mt-4 flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep"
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
                <Link to="/" className="mt-3 block text-center text-sm text-gold-deep">
                  Home
                </Link>
              </>
            ) : (
              <>
                <p className="kicker">Not sent</p>
                <h2 id="request-result-title" className="font-heading text-2xl font-semibold">
                  Request failed
                </h2>
                <p className="mt-2 text-sm text-ink/70">{submitResult.message}</p>
                <p className="mt-2 text-sm text-ink/60">
                  Check your connection and try again. Your voice note is still attached if you
                  saved one.
                </p>
                <button
                  type="button"
                  className="mt-4 flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep"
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
