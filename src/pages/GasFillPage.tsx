import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Flame, MapPin, Receipt } from "lucide-react";
import { apiFetch } from "@/api/apiFetch";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useGasCylinders, useGasDeliveryFeeGhs } from "@/api/DeliveryConfigApi";
import {
  Chip,
  CostSummary,
  OptionCard,
  ResultDialog,
  ServiceShell,
  Step,
} from "@/components/service/ServiceUi";
import { fieldClass, labelClass, outlineButtonClass, redButtonClass } from "@/lib/formStyles";
import { cn } from "@/lib/utils";
import PromoCodeField, { promoDiscountOn, usePromoCode } from "@/components/PromoCodeField";

const BRANDS = ["Any", "Total", "Shell", "Oryx"];
const MIN_FILL = 20;
const QUICK_AMOUNTS = [50, 100, 150, 200];

type SuccessInfo = {
  trackingId: string;
  totalAmount: number;
  fillAmountGhs: number;
};

const GasFillPage = () => {
  const navigate = useNavigate();
  const deliveryFee = useGasDeliveryFeeGhs();
  const cylinders = useGasCylinders();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<SuccessInfo | null>(null);
  const [selectedSize, setSelectedSize] = useState("12.5kg");
  const [fillAmount, setFillAmount] = useState("100");
  const [brand, setBrand] = useState("Any");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const successRef = useFocusTrap<HTMLDivElement>(Boolean(success), () => setSuccess(null));

  useEffect(() => {
    if (cylinders.length > 0 && !cylinders.some((c) => c.size === selectedSize)) {
      setSelectedSize(cylinders[0].size);
    }
  }, [cylinders, selectedSize]);

  const activeCylinder = cylinders.find((c) => c.size === selectedSize) || cylinders[0];
  const fullPrice = activeCylinder?.fullPriceGhs ?? 120;
  const fillGhs = useMemo(() => {
    const n = Number(fillAmount);
    return Number.isFinite(n) ? n : 0;
  }, [fillAmount]);
  const { promo, setPromo, promoCode } = usePromoCode();
  const promoDiscount = promoDiscountOn(deliveryFee, promo);
  const estimate = (fillGhs > 0 ? fillGhs + deliveryFee : deliveryFee) - promoDiscount;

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
          promoCode,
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
      setPromo(null);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Unable to submit");
    } finally {
      setLoading(false);
    }
  };

  const tooLow = fillAmount !== "" && fillGhs < MIN_FILL;

  // Inline on phones; sticky beside the form on lg+.
  const costSummary = (
    <CostSummary
      intro={
        <>
          Rider collects your empty, fills{" "}
          <strong className="tabular-nums">₵{fillGhs > 0 ? fillGhs.toFixed(0) : "—"}</strong> at
          the plant, and brings it back.
        </>
      }
      rows={[
        ["Gas fill", `₵${Math.max(0, fillGhs).toFixed(2)}`],
        ["Delivery", `₵${deliveryFee.toFixed(2)}`],
        ...(promoDiscount > 0
          ? ([[`Promo ${promo?.code}`, `−₵${promoDiscount.toFixed(2)}`]] as [string, string][])
          : []),
      ]}
      total={`₵${estimate.toFixed(2)}`}
    />
  );

  return (
    <ServiceShell
      aside={costSummary}
      kicker="Gas refill"
      title="Fill your"
      highlight="empty."
      intro="One empty cylinder. Say how much you want filled — ₵100, ₵150, or full — then we bring it back."
      image="/home/services/gas.webp"
      icon={Flame}
    >
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <Step n={1} title="Empty cylinder size" hint="The bottle you have ready for pickup.">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {cylinders.map(({ size, fullPriceGhs }) => (
              <OptionCard
                key={size}
                selected={selectedSize === size}
                onClick={() => setSelectedSize(size)}
                title={size}
                sub={`Full ~₵${fullPriceGhs.toFixed(0)}`}
              />
            ))}
          </div>
        </Step>

        <Step n={2} title="How much to fill" hint="What you can pay for gas, not including delivery.">
          <div className="flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((amt) => (
              <Chip key={amt} selected={fillGhs === amt} onClick={() => setFillAmount(String(amt))}>
                ₵{amt}
              </Chip>
            ))}
            <Chip selected={fillGhs === fullPrice} onClick={() => setFillAmount(String(fullPrice))}>
              Full (~₵{fullPrice})
            </Chip>
          </div>
          <label className={cn(labelClass, "mt-4")}>
            Amount (GHS)
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 font-bold text-ago-muted">
                ₵
              </span>
              <input
                value={fillAmount}
                onChange={(e) => setFillAmount(e.target.value.replace(/[^\d.]/g, ""))}
                className={cn(fieldClass, "pl-8 font-bold tabular-nums", tooLow && "border-ago-red")}
                inputMode="decimal"
                aria-invalid={tooLow}
                aria-describedby="fill-min"
                required
                min={MIN_FILL}
              />
            </div>
          </label>
          <p
            id="fill-min"
            className={cn("mt-1.5 text-sm", tooLow ? "font-bold text-ago-red-deep" : "text-ago-muted")}
          >
            Minimum ₵{MIN_FILL}.
          </p>
        </Step>

        <Step n={3} title="Brand on your empty">
          <div className="flex flex-wrap gap-2">
            {BRANDS.map((b) => (
              <Chip key={b} selected={brand === b} onClick={() => setBrand(b)}>
                {b}
              </Chip>
            ))}
          </div>
        </Step>

        <div className="lg:hidden">{costSummary}</div>

        <Step n={4} title="Where and how to reach you">
          <div className="space-y-4">
            <label className={labelClass}>
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4 text-ago-green" aria-hidden />
                Deliver to
              </span>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={fieldClass}
                placeholder="Landmark, house colour, area"
                required
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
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
                Note for rider <span className="font-medium text-ago-muted">(optional)</span>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={fieldClass}
                  placeholder="Gate code, where the empty dey…"
                />
              </label>
            </div>
          </div>
        </Step>

        <PromoCodeField service="gas" promo={promo} onChange={setPromo} disabled={loading} />

        <button type="submit" disabled={loading || fillGhs < MIN_FILL} className={redButtonClass}>
          {loading ? "Sending…" : "Request fill"}
        </button>
      </form>

      {success && (
        <ResultDialog dialogRef={successRef} onClose={() => setSuccess(null)} code={success.trackingId}>
          <p className="mt-3 text-[15px] tabular-nums text-ago-muted">
            Fill <strong className="text-ago-ink">₵{success.fillAmountGhs.toFixed(2)}</strong> · total ~
            <strong className="text-ago-ink">₵{success.totalAmount.toFixed(2)}</strong>
          </p>
          <div className="mt-4 rounded-2xl bg-ago-sun-tint p-4 text-left text-[15px]">
            <p className="flex items-center gap-2 font-bold">
              <Receipt className="size-4 text-ago-sun-deep" aria-hidden />
              When the cylinder returns
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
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
            className={cn(redButtonClass, "mt-5")}
            onClick={() => {
              const code = success.trackingId;
              setSuccess(null);
              navigate(`/order-status?trackingId=${encodeURIComponent(code)}`);
            }}
          >
            Track it
          </button>
          <button type="button" className={cn(outlineButtonClass, "mt-2")} onClick={() => setSuccess(null)}>
            Close
          </button>
          <Link
            to="/"
            className="mt-1 flex h-11 items-center justify-center text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
          >
            Back home
          </Link>
        </ResultDialog>
      )}
    </ServiceShell>
  );
};

export default GasFillPage;
