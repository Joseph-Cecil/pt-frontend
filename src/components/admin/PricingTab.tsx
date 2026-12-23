import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useGetSettings, useUpdateSettings } from "@/api/AdminApi";
import CrossAreaFeesPanel from "@/components/admin/CrossAreaFeesPanel";
import GasCylindersPanel from "@/components/admin/GasCylindersPanel";
import { staffBtn, staffCard, staffHeading } from "@/components/staff/staffStyles";

const inputCls =
  "mt-1 h-12 w-full rounded-xl border border-ago-line bg-white px-3.5 text-base tabular-nums";

/**
 * Single source of truth for all platform-wide prices, delivery fees,
 * MoMo fees, revenue splits, cross-area fees, and gas cylinder prices.
 */
const PricingTab = () => {
  const { data: settings, isLoading } = useGetSettings();
  const { update: updateSettings } = useUpdateSettings();
  const [saving, setSaving] = useState(false);

  // Customer-facing delivery & service fees
  const [baseDeliveryFee, setBaseDeliveryFee] = useState("");
  const [gasFee, setGasFee] = useState("");
  const [wellnessFee, setWellnessFee] = useState("");
  const [staticDeliveryFee, setStaticDeliveryFee] = useState("");
  const [staticShoppingFee, setStaticShoppingFee] = useState("");
  const [binBookingFee, setBinBookingFee] = useState("");

  // MoMo service fee
  const [momoPct, setMomoPct] = useState("");
  const [momoFloor, setMomoFloor] = useState("");
  const [momoCap, setMomoCap] = useState("");

  // Splits, platform fees & promos
  const [deliveryPct, setDeliveryPct] = useState("");
  const [mmPct, setMmPct] = useState("");
  const [binPlatformPct, setBinPlatformPct] = useState("");
  const [handlerSharePct, setHandlerSharePct] = useState("");
  const [weeklyShopFee, setWeeklyShopFee] = useState("");
  const [referralDiscountPct, setReferralDiscountPct] = useState("");

  useEffect(() => {
    if (!settings) return;
    setBaseDeliveryFee(String(settings.defaultDeliveryFee ?? 8));
    setGasFee(String(settings.gasDeliveryFeeGhs ?? 10));
    setWellnessFee(String(settings.wellnessDeliveryFeeGhs ?? 15));
    setStaticDeliveryFee(String(settings.staticDeliveryFeeGhs ?? 8));
    setStaticShoppingFee(String(settings.staticShoppingFeeGhs ?? 10));
    setBinBookingFee(
      settings.binBookingFeeGhs != null ? String(settings.binBookingFeeGhs) : ""
    );
    setMomoPct(String(settings.momoFeePct ?? 3));
    setMomoFloor(String(settings.momoFeeFloorGhs ?? 1));
    setMomoCap(String(settings.momoFeeCapGhs ?? 20));
    setDeliveryPct(String(settings.deliveryFeePercentage ?? 60));
    setMmPct(String(settings.mobileMoneyFeeSharePercentage ?? 60));
    setBinPlatformPct(String(settings.binPlatformFeePercentage ?? 70));
    setHandlerSharePct(String(settings.handlerSharePercentage ?? 10));
    setWeeklyShopFee(String(settings.weeklyShopFeeGhs ?? 50));
    setReferralDiscountPct(String(settings.referralFirstOrderDeliveryDiscountPct ?? 50));
  }, [settings]);

  const handleSave = async () => {
    if (!settings) {
      toast.error("Settings are still loading — try again in a moment");
      return;
    }

    const base = Number(baseDeliveryFee);
    const gas = Number(gasFee);
    const wellness = Number(wellnessFee);
    const staticDel = Number(staticDeliveryFee);
    const staticShop = Number(staticShoppingFee);
    const binTrimmed = binBookingFee.trim();
    const binFeeVal = binTrimmed === "" ? null : Number(binTrimmed);
    const momo = Number(momoPct);
    const floor = Number(momoFloor);
    const cap = Number(momoCap);
    const dPct = Number(deliveryPct);
    const mPct = Number(mmPct);
    const bPct = Number(binPlatformPct);
    const hPct = Number(handlerSharePct);
    const shopWeekly = Number(weeklyShopFee);
    const refDisc = Number(referralDiscountPct);

    const moneyNums = [base, gas, wellness, staticDel, staticShop, momo, floor, cap, shopWeekly];
    const pctNums = [dPct, mPct, bPct, hPct, refDisc];

    if (
      !moneyNums.every((n) => Number.isFinite(n) && n >= 0) ||
      !pctNums.every((n) => Number.isFinite(n) && n >= 0 && n <= 100) ||
      (binFeeVal !== null && (!Number.isFinite(binFeeVal) || binFeeVal < 0))
    ) {
      toast.error("Enter valid non-negative fees and percentages between 0 and 100");
      return;
    }

    setSaving(true);
    try {
      await updateSettings({
        ...settings,
        defaultDeliveryFee: base,
        gasDeliveryFeeGhs: gas,
        wellnessDeliveryFeeGhs: wellness,
        staticDeliveryFeeGhs: staticDel,
        staticShoppingFeeGhs: staticShop,
        binBookingFeeGhs: binFeeVal,
        momoFeePct: momo,
        momoFeeFloorGhs: floor,
        momoFeeCapGhs: cap,
        deliveryFeePercentage: dPct,
        mobileMoneyFeeSharePercentage: mPct,
        binPlatformFeePercentage: bPct,
        handlerSharePercentage: hPct,
        weeklyShopFeeGhs: shopWeekly,
        referralFirstOrderDeliveryDiscountPct: refDisc,
      });
      toast.success("All pricing & fees saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save settings");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading && !settings) {
    return <p className="py-8 text-sm text-ago-muted">Loading pricing settings…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Platform pricing</p>
          <h2 className={staffHeading}>Pricing & fees</h2>
          <p className="mt-1 text-sm text-ago-muted">
            Every delivery fee, service charge, and payout split across AgoDeliver in one place.
            Changes apply to new orders immediately; existing orders keep the fee they were booked at.
          </p>
        </div>
        {settings?.updatedAt && (
          <p className="text-xs text-ago-muted">
            Last updated{" "}
            {new Date(settings.updatedAt).toLocaleString("en-GB", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        )}
      </div>

      {/* 1. Customer-facing delivery & service fees */}
      <section className={staffCard}>
        <h3 className="font-heading text-base font-semibold">Delivery & service fees</h3>
        <p className="mt-1 text-sm text-ago-muted">
          Shown to customers at checkout and on service request pages.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-sm">
            Shop delivery — same area (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className={inputCls}
              value={baseDeliveryFee}
              onChange={(e) => setBaseDeliveryFee(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Gas delivery (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className={inputCls}
              value={gasFee}
              onChange={(e) => setGasFee(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Wellness delivery (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className={inputCls}
              value={wellnessFee}
              onChange={(e) => setWellnessFee(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Send-a-rider delivery (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className={inputCls}
              value={staticDeliveryFee}
              onChange={(e) => setStaticDeliveryFee(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Send-a-rider shopping fee (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className={inputCls}
              value={staticShoppingFee}
              onChange={(e) => setStaticShoppingFee(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Bin booking fee (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              placeholder="Auto (₵8–₵30)"
              className={inputCls}
              value={binBookingFee}
              onChange={(e) => setBinBookingFee(e.target.value)}
            />
            <span className="mt-1 block text-xs text-ago-muted">
              Flat price system-wide; leave blank for bag-tiered default.
            </span>
          </label>
        </div>
      </section>

      {/* 2. MoMo service fee */}
      <section className={staffCard}>
        <h3 className="font-heading text-base font-semibold">Mobile Money (MoMo) fee</h3>
        <p className="mt-1 text-sm text-ago-muted">
          Service fee charged on MoMo runs: percentage of transfer amount, clamped between floor and cap.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block text-sm">
            MoMo fee (%)
            <input
              type="number"
              min={0}
              step="0.1"
              inputMode="decimal"
              className={inputCls}
              value={momoPct}
              onChange={(e) => setMomoPct(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Minimum fee / floor (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className={inputCls}
              value={momoFloor}
              onChange={(e) => setMomoFloor(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Maximum fee / cap (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className={inputCls}
              value={momoCap}
              onChange={(e) => setMomoCap(e.target.value)}
            />
          </label>
        </div>
      </section>

      {/* 3. Splits, platform fees & promos */}
      <section className={staffCard}>
        <h3 className="font-heading text-base font-semibold">Payout splits, platform fees & promos</h3>
        <p className="mt-1 text-sm text-ago-muted">
          Feeds Monday rider payouts, handler pay, weekly shop shelf fees, and referral discounts.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-sm">
            Rider % of delivery fee
            <input
              type="number"
              min={0}
              max={100}
              inputMode="decimal"
              className={inputCls}
              value={deliveryPct}
              onChange={(e) => setDeliveryPct(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Rider % of MoMo fee
            <input
              type="number"
              min={0}
              max={100}
              inputMode="decimal"
              className={inputCls}
              value={mmPct}
              onChange={(e) => setMmPct(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Ago % of bin booking fee
            <input
              type="number"
              min={0}
              max={100}
              inputMode="decimal"
              className={inputCls}
              value={binPlatformPct}
              onChange={(e) => setBinPlatformPct(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Handler share of team platform share (%)
            <input
              type="number"
              min={0}
              max={100}
              inputMode="decimal"
              className={inputCls}
              value={handlerSharePct}
              onChange={(e) => setHandlerSharePct(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Weekly shop shelf fee (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className={inputCls}
              value={weeklyShopFee}
              onChange={(e) => setWeeklyShopFee(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Referral 1st-order delivery discount (%)
            <input
              type="number"
              min={0}
              max={100}
              inputMode="decimal"
              className={inputCls}
              value={referralDiscountPct}
              onChange={(e) => setReferralDiscountPct(e.target.value)}
            />
          </label>
        </div>
        <div className="mt-5">
          <button
            type="button"
            className={staffBtn.primary}
            disabled={!settings || saving}
            onClick={() => void handleSave()}
          >
            {saving ? "Saving…" : "Save all pricing & fees"}
          </button>
        </div>
      </section>

      {/* 4. Cross-area delivery fees */}
      <section className={staffCard}>
        <h3 className="font-heading text-base font-semibold">Cross-area delivery fees</h3>
        <p className="mt-1 text-sm text-ago-muted">
          Custom delivery fee when the shop and customer are in different neighbourhoods.
        </p>
        <div className="mt-3">
          <CrossAreaFeesPanel />
        </div>
      </section>

      {/* 5. Gas cylinder full-fill prices */}
      <section className={staffCard}>
        <h3 className="font-heading text-base font-semibold">Gas cylinder prices</h3>
        <p className="mt-1 text-sm text-ago-muted">
          Full-fill prices shown on the Gas Fill page.
        </p>
        <div className="mt-3">
          <GasCylindersPanel />
        </div>
      </section>
    </div>
  );
};

export default PricingTab;
