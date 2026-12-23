import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { MapPin, Trash2, Truck } from "lucide-react";
import { apiFetch } from "@/api/apiFetch";
import { useAuth } from "@/auth/AuthProvider";
import { persistHomeAreaId, readStoredHomeAreaId, useGeoAreas } from "@/api/geoApi";
import {
  BookedBanner,
  Chip,
  Counter,
  CostSummary,
  OptionCard,
  ServiceShell,
  Step,
  ToggleRow,
} from "@/components/service/ServiceUi";
import { fieldClass, labelClass, redButtonClass } from "@/lib/formStyles";
import { cn } from "@/lib/utils";
import PromoCodeField, { promoDiscountOn, usePromoCode } from "@/components/PromoCodeField";

const WINDOWS = [
  { id: "morning", label: "Morning" },
  { id: "afternoon", label: "Afternoon" },
  { id: "evening", label: "Evening" },
] as const;

/**
 * Phase 13 — Bin / garbage collection (not in the 53 screens).
 * Fee is quoted server-side; collectors are trained partners only.
 */
const BinRequestPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { areas } = useGeoAreas();
  const [loadType, setLoadType] = useState<"bags" | "full_skip">("bags");
  const [bagCount, setBagCount] = useState(2);
  const [windowId, setWindowId] =
    useState<(typeof WINDOWS)[number]["id"]>("morning");
  const [missedUs, setMissedUs] = useState(false);
  const [areaName, setAreaName] = useState("");
  const [landmark, setLandmark] = useState("");
  const [phone, setPhone] = useState(user?.phoneNumber || user?.whatsappNumber || "");
  const [notes, setNotes] = useState("");
  const [feeGhs, setFeeGhs] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [trackingId, setTrackingId] = useState<string | null>(null);
  const [bookedFeeGhs, setBookedFeeGhs] = useState<number | null>(null);
  const { promo, setPromo, promoCode } = usePromoCode();

  useEffect(() => {
    const stored = readStoredHomeAreaId();
    if (stored && areas.length) {
      const match = areas.find((a) => a._id === stored || a.slug === stored);
      if (match) setAreaName(match.name);
    } else if (user?.areaName) {
      setAreaName(user.areaName);
    }
  }, [areas, user?.areaName]);

  useEffect(() => {
    const q = new URLSearchParams({
      loadType,
      bagCount: String(bagCount),
      window: windowId,
      missedUs: String(missedUs),
    });
    let cancelled = false;
    apiFetch(`/api/bin/quote?${q}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && typeof d.feeGhs === "number") setFeeGhs(d.feeGhs);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [loadType, bagCount, windowId, missedUs]);

  const promoDiscount = feeGhs != null ? promoDiscountOn(feeGhs, promo) : 0;
  const feeLabel = useMemo(
    () => (feeGhs != null ? `₵${(feeGhs - promoDiscount).toFixed(2)}` : "…"),
    [feeGhs, promoDiscount]
  );

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!areaName.trim() || !landmark.trim() || !phone.trim()) {
      toast.error("Area, landmark, and phone are required");
      return;
    }
    setLoading(true);
    try {
      const area = areas.find(
        (a) => a.name.toLowerCase() === areaName.trim().toLowerCase()
      );
      if (area?._id) persistHomeAreaId(area._id);

      const res = await apiFetch("/api/bin", {
        method: "POST",
        body: JSON.stringify({
          phoneNumber: phone,
          customerName: user?.name || "",
          areaName: areaName.trim(),
          landmark: landmark.trim(),
          loadType,
          bagCount: loadType === "bags" ? bagCount : undefined,
          preferredWindow: windowId,
          missedUs,
          notes,
          channel: "app",
          promoCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not book collection");
      setTrackingId(data.trackingId);
      setBookedFeeGhs(typeof data.feeGhs === "number" ? data.feeGhs : null);
      setPromo(null);
      toast.success("Collector go get the job");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  // Inline on phones; sticky beside the form on lg+.
  const costSummary = (
    <CostSummary
      title="What it costs"
      intro="Pay the collector on arrival, plus their price for taking the bin."
      rows={
        promoDiscount > 0 && feeGhs != null
          ? [
              ["Booking fee", `₵${feeGhs.toFixed(2)}`],
              [`Promo ${promo?.code}`, `−₵${promoDiscount.toFixed(2)}`],
            ]
          : []
      }
      totalLabel={promoDiscount > 0 ? "You pay" : "Booking fee"}
      total={feeLabel}
    />
  );

  return (
    <ServiceShell
      aside={costSummary}
      kicker="Bin collection"
      title="Call the"
      highlight="collector."
      intro="Bags or a full skip. We send a trained partner — not a random chop rider. You pay the booking fee below; the collector tells you their price for taking the bin when they arrive."
      image="/home/services/bin.webp"
      icon={Trash2}
    >
      {trackingId && (
        <BookedBanner code={trackingId}>
          {bookedFeeGhs != null && (
            <p className="mt-0.5 text-sm tabular-nums">
              Booking fee <strong className="text-ago-ink">₵{bookedFeeGhs.toFixed(2)}</strong>
            </p>
          )}
          <button
            type="button"
            onClick={() => navigate(`/order-status?trackingId=${trackingId}`)}
            className="mt-1 h-11 text-sm font-bold text-ago-green hover:text-ago-green-deep"
          >
            Track in My orders
          </button>
        </BookedBanner>
      )}

      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        <Step n={1} title="What to collect">
          <div className="grid grid-cols-2 gap-2.5">
            <OptionCard
              selected={loadType === "bags"}
              onClick={() => setLoadType("bags")}
              title="Bags"
              sub="Rubbish bags at your gate"
            />
            <OptionCard
              selected={loadType === "full_skip"}
              onClick={() => setLoadType("full_skip")}
              title="Full skip"
              sub="A full bin or skip"
            />
          </div>
          {loadType === "bags" && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ago-sand p-4">
              <span className="font-bold">How many bags</span>
              <Counter value={bagCount} onChange={setBagCount} min={1} max={20} label="Bags" />
            </div>
          )}
        </Step>

        <Step n={2} title="When">
          <div className="flex flex-wrap gap-2">
            {WINDOWS.map((w) => (
              <Chip key={w.id} selected={windowId === w.id} onClick={() => setWindowId(w.id)}>
                {w.label}
              </Chip>
            ))}
          </div>
          <ToggleRow
            className="mt-4"
            checked={missedUs}
            onChange={setMissedUs}
            icon={Truck}
            title="The truck missed us"
            description="Zoomlion or the municipal truck skipped your pickup. We treat it as urgent (+₵3)."
          />
        </Step>

        <Step n={3} title="Where">
          <div className="space-y-4">
            <label className={labelClass}>
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4 text-ago-green" aria-hidden />
                Area
              </span>
              <select
                value={areaName}
                onChange={(e) => setAreaName(e.target.value)}
                className={cn(fieldClass, "font-bold")}
                required
              >
                <option value="">Pick your area</option>
                {areas.map((a) => (
                  <option key={a._id} value={a.name}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Landmark / gate
              <input
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Blue gate near the mosque"
                className={fieldClass}
                required
              />
            </label>
            <label className={labelClass}>
              Phone
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={fieldClass}
                inputMode="tel"
                autoComplete="tel"
                required
              />
            </label>
            <label className={labelClass}>
              Notes <span className="font-medium text-ago-muted">(optional)</span>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className={cn(fieldClass, "h-auto py-3")}
              />
            </label>
          </div>
        </Step>

        <div className="lg:hidden">{costSummary}</div>

        <PromoCodeField
          service="bin"
          promo={promo}
          onChange={setPromo}
          appliesToLabel="off the booking fee"
          disabled={loading}
        />

        <button type="submit" disabled={loading} className={redButtonClass}>
          {loading ? "Sending…" : "Book collection"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ago-muted">
        Municipal partner required for dump sites — Ago only dispatches the collector.
      </p>
      <Link
        to="/"
        className="mt-1 flex h-11 items-center justify-center text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
      >
        Back home
      </Link>
    </ServiceShell>
  );
};

export default BinRequestPage;
