import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { apiFetch } from "@/api/apiFetch";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useGasDeliveryFeeGhs } from "@/api/DeliveryConfigApi";

/** Typical full-fill list prices — used as “fill full” presets only. */
const FULL_FILL_PRICES: Record<string, number> = {
  "3kg": 25,
  "6kg": 50,
  "12.5kg": 120,
  "25kg": 230,
  "50kg": 450,
};
const BRANDS = ["Any", "Total", "Shell", "Oryx"];
const MIN_FILL = 20;
const QUICK_AMOUNTS = [50, 100, 150, 200];
const inputClass =
  "mt-1 h-11 w-full rounded-[4px] border border-divider bg-white px-3 text-ink outline-none focus-visible:ring-2 focus-visible:ring-gold";

type SuccessInfo = {
  trackingId: string;
  totalAmount: number;
  fillAmountGhs: number;
};

const GasFillPage = () => {
  const navigate = useNavigate();
  const deliveryFee = useGasDeliveryFeeGhs();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<SuccessInfo | null>(null);
  const [selectedSize, setSelectedSize] = useState("12.5kg");
  const [fillAmount, setFillAmount] = useState("100");
  const [brand, setBrand] = useState("Any");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const successRef = useFocusTrap<HTMLDivElement>(Boolean(success), () => setSuccess(null));

  const fullPrice = FULL_FILL_PRICES[selectedSize] || 120;
  const fillGhs = useMemo(() => {
    const n = Number(fillAmount);
    return Number.isFinite(n) ? n : 0;
  }, [fillAmount]);
  const estimate = fillGhs > 0 ? fillGhs + deliveryFee : deliveryFee;

  const resetForm = () => {
    setSelectedSize("12.5kg");
    setFillAmount("100");
    setBrand("Any");
    setAddress("");
    setPhone("");
    setNotes("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !phone) {
      toast.error("Delivery address and phone are required");
      return;
    }
    if (fillGhs < MIN_FILL) {
      toast.error(`Fill amount must be at least ₵${MIN_FILL}`);
      return;
    }
    setLoading(true);
    try {
      const response = await apiFetch("/api/gas-order", {
        method: "POST",
        body: JSON.stringify({
          items: [
            {
              size: selectedSize,
              quantity: 1,
              brandPreference: brand === "Any" ? "Any Brand" : brand,
              exchangeCylinder: true,
              fillAmountGhs: fillGhs,
            },
          ],
          deliveryAddress: address,
          phoneNumber: phone,
          notes,
          paymentMethod: "cash",
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to submit gas order");
      setSuccess({
        trackingId: data.trackingId,
        totalAmount: Number(data.totalAmount) || estimate,
        fillAmountGhs: Number(data.fillAmountGhs) || fillGhs,
      });
      resetForm();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Unable to submit");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-ink">
      <div className="mx-auto max-w-xl">
        <p className="kicker">Gas fill</p>
        <h1 className="font-heading text-3xl font-semibold text-balance">
          Fill your empty
        </h1>
        <p className="mt-2 text-sm text-ink/70">
          One empty cylinder. Say how much you want filled — ₵100, ₵150, or full — then we bring
          it back.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <section>
            <h2 className="font-heading text-xl font-semibold">Empty cylinder size</h2>
            <p className="mt-1 text-sm text-ink/65">The bottle you have ready for pickup.</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {Object.keys(FULL_FILL_PRICES).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`rounded-[4px] border px-3 py-3 text-left ${
                    selectedSize === size ? "border-gold text-gold-deep" : "border-divider"
                  }`}
                >
                  <span className="block font-heading font-semibold">{size}</span>
                  <span className="text-xs text-ink/55">
                    Full ~₵{FULL_FILL_PRICES[size].toFixed(0)}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-heading text-xl font-semibold">How much to fill</h2>
            <p className="mt-1 text-sm text-ink/65">
              Enter what you can pay for gas (not including delivery).
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setFillAmount(String(amt))}
                  className={`rounded-[4px] border px-3 py-1.5 text-sm tabular-nums ${
                    fillGhs === amt ? "border-gold text-gold-deep" : "border-divider"
                  }`}
                >
                  ₵{amt}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setFillAmount(String(fullPrice))}
                className={`rounded-[4px] border px-3 py-1.5 text-sm ${
                  fillGhs === fullPrice ? "border-gold text-gold-deep" : "border-divider"
                }`}
              >
                Full (~₵{fullPrice})
              </button>
            </div>
            <label className="mt-3 block text-sm">
              Amount (GHS)
              <div className="relative mt-1">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/50">
                  ₵
                </span>
                <input
                  value={fillAmount}
                  onChange={(e) => setFillAmount(e.target.value.replace(/[^\d.]/g, ""))}
                  className={`${inputClass} pl-7`}
                  inputMode="decimal"
                  required
                  min={MIN_FILL}
                />
              </div>
            </label>
          </section>

          <div>
            <p className="text-sm">Brand on your empty</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {BRANDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBrand(b)}
                  className={`rounded-[4px] border px-3 py-1.5 text-sm ${
                    brand === b ? "border-gold text-gold-deep" : "border-divider"
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[4px] border border-divider bg-white p-4 text-sm">
            <p className="text-ink/70">
              Rider collects your empty, fills ₵{fillGhs > 0 ? fillGhs.toFixed(0) : "—"} at the
              plant, and brings it back.
            </p>
            <div className="mt-3 flex justify-between">
              <span>Gas fill</span>
              <span className="tabular-nums">₵{Math.max(0, fillGhs).toFixed(2)}</span>
            </div>
            <div className="mt-1 flex justify-between">
              <span>Delivery</span>
              <span className="tabular-nums">₵{deliveryFee.toFixed(2)}</span>
            </div>
            <div className="mt-2 flex justify-between font-heading font-semibold">
              <span>Estimate</span>
              <span className="tabular-nums">₵{estimate.toFixed(2)}</span>
            </div>
          </div>

          <label className="block text-sm">
            Deliver to
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={inputClass}
              placeholder="Landmark, house colour, area"
              required
            />
          </label>
          <label className="block text-sm">
            Phone
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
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
              placeholder="Gate code, where the empty dey…"
            />
          </label>

          <button
            type="submit"
            disabled={loading || fillGhs < MIN_FILL}
            className="flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep disabled:opacity-50"
          >
            {loading ? "Sending…" : "Request fill"}
          </button>
        </form>
      </div>

      {success && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          role="presentation"
          onClick={() => setSuccess(null)}
        >
          <div
            ref={successRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gas-success-title"
            className="w-full max-w-sm rounded-[4px] border border-divider bg-paper p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="kicker">Request in</p>
            <h2 id="gas-success-title" className="font-heading text-2xl font-semibold">
              We don hear you.
            </h2>
            <p className="mt-2 font-mono text-sm">{success.trackingId}</p>
            <p className="mt-1 text-sm tabular-nums text-ink/70">
              Fill ₵{success.fillAmountGhs.toFixed(2)} · total ~₵{success.totalAmount.toFixed(2)}
            </p>
            <div className="mt-4 rounded-[4px] border border-gold/40 bg-white px-3 py-3 text-sm text-ink/80">
              <p className="font-heading font-semibold text-gold-deep">When the cylinder returns</p>
              <ul className="mt-2 list-disc space-y-1.5 pl-4">
                <li>
                  Ask the rider for the <strong>plant receipt</strong> before they leave.
                </li>
                <li>
                  Check the receipt — confirm the <strong>amount filled</strong> matches what you
                  asked for.
                </li>
              </ul>
            </div>
            <button
              type="button"
              className="mt-4 flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep"
              onClick={() => {
                const code = success.trackingId;
                setSuccess(null);
                navigate(`/order-status?trackingId=${encodeURIComponent(code)}`);
              }}
            >
              Track it
            </button>
            <button
              type="button"
              className="mt-2 flex h-11 w-full items-center justify-center rounded-[4px] border border-divider font-heading text-ink"
              onClick={() => setSuccess(null)}
            >
              Close
            </button>
            <Link to="/" className="mt-3 block text-center text-sm text-gold-deep">
              Home
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default GasFillPage;
