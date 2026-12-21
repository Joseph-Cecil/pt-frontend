import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { apiFetch } from "@/api/apiFetch";
import { useAuth } from "@/auth/AuthProvider";
import { persistHomeAreaId, readStoredHomeAreaId, useGeoAreas } from "@/api/geoApi";

const WINDOWS = [
  { id: "morning", label: "Morning" },
  { id: "afternoon", label: "Afternoon" },
  { id: "evening", label: "Evening" },
] as const;

const inputClass =
  "mt-1 h-11 w-full rounded-[4px] border border-divider bg-white px-3 text-ink outline-none focus-visible:ring-2 focus-visible:ring-gold";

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

  const feeLabel = useMemo(
    () => (feeGhs != null ? `₵${feeGhs.toFixed(2)}` : "…"),
    [feeGhs]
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
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not book collection");
      setTrackingId(data.trackingId);
      setFeeGhs(typeof data.feeGhs === "number" ? data.feeGhs : feeGhs);
      toast.success("Collector go get the job");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-ink">
      <div className="mx-auto max-w-xl">
        <p className="kicker">Bin collection</p>
        <h1 className="font-heading text-3xl font-semibold text-balance">
          Call the collector
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">
          Bags or a full skip. We send a trained partner — not a random chop rider. You pay
          the booking fee below; the collector tells you their price for taking the bin when
          they arrive.
        </p>

        {trackingId && (
          <div className="mt-5 rounded-[4px] border border-divider bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-gold-deep">Tracking</p>
            <p className="font-mono">{trackingId}</p>
            {feeGhs != null && (
              <p className="mt-1 text-sm tabular-nums">Booking fee {feeLabel}</p>
            )}
            <button
              type="button"
              onClick={() => navigate(`/order-status?trackingId=${trackingId}`)}
              className="mt-3 text-sm text-gold-deep"
            >
              Track in My jobs
            </button>
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-6 space-y-6">
          <section>
            <h2 className="font-heading text-xl font-semibold">What to collect</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(
                [
                  ["bags", "Bags"],
                  ["full_skip", "Full skip"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLoadType(id)}
                  className={`h-11 rounded-[4px] border font-heading text-sm font-semibold ${
                    loadType === id
                      ? "border-gold bg-gold/10 text-gold-deep"
                      : "border-divider bg-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {loadType === "bags" && (
              <label className="mt-3 block text-sm">
                How many bags
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={bagCount}
                  onChange={(e) => setBagCount(Number(e.target.value) || 1)}
                  className={inputClass}
                />
              </label>
            )}
          </section>

          <section>
            <h2 className="font-heading text-xl font-semibold">Window</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {WINDOWS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWindowId(w.id)}
                  className={`h-11 rounded-[4px] border text-sm ${
                    windowId === w.id
                      ? "border-gold bg-gold/10 text-gold-deep"
                      : "border-divider bg-white"
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
            <label className="mt-3 flex items-start gap-3 rounded-[4px] border border-divider bg-white px-3 py-3 text-sm">
              <input
                type="checkbox"
                checked={missedUs}
                onChange={(e) => setMissedUs(e.target.checked)}
                className="mt-0.5 size-4 accent-gold"
              />
              <span>
                <span className="block font-heading font-semibold">The truck missed us</span>
                <span className="block text-ink/65">
                  Zoomlion or the municipal truck skipped your pickup. We treat it as urgent (+₵3).
                </span>
              </span>
            </label>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-semibold">Where</h2>
            <label className="block text-sm">
              Area
              <select
                value={areaName}
                onChange={(e) => setAreaName(e.target.value)}
                className={inputClass}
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
            <label className="block text-sm">
              Landmark / gate
              <input
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Blue gate near the mosque"
                className={inputClass}
                required
              />
            </label>
            <label className="block text-sm">
              Phone
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputClass}
                required
              />
            </label>
            <label className="block text-sm">
              Notes (optional)
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className={`${inputClass} h-auto py-2`}
              />
            </label>
          </section>

          <div className="border-t border-divider pt-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-ink/70">Booking fee</span>
              <span className="font-heading text-2xl font-semibold tabular-nums text-gold-deep">
                {feeLabel}
              </span>
            </div>
            <p className="mt-1 text-xs text-ink/55">
              Pay the collector on arrival, plus their price for taking the bin.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center rounded-[4px] border border-gold font-heading text-base font-semibold text-gold-deep disabled:opacity-50"
          >
            {loading ? "Sending…" : "Book collection"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-ink/55">
          Municipal partner required for dump sites — Ago only dispatches the collector.
        </p>
        <Link to="/" className="mt-4 block text-center text-sm text-gold-deep">
          Back home
        </Link>
      </div>
    </div>
  );
};

export default BinRequestPage;
