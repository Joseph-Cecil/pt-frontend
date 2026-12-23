import { useEffect, useState } from "react";
import { toast } from "sonner";
import { bookAd, getAdSlots, listMyAds, payAd, VendorAd } from "@/api/adsApi";
import FestiveBannerField from "@/components/FestiveBannerField";
import { Restaurant } from "@/types";

type Props = { restaurant: Restaurant };

const PLACEMENTS = [
  { id: "shop_list", label: "Shop list" },
  { id: "home_plate", label: "Home plate" },
  { id: "whatsapp_blast", label: "WhatsApp blast" },
] as const;

/** Screen 18 — book advert: placement, week, MoMo ref. */
const BookAdPanel = ({ restaurant }: Props) => {
  const [ads, setAds] = useState<VendorAd[]>([]);
  const [placement, setPlacement] = useState<string>("shop_list");
  const [weeks, setWeeks] = useState<
    { weekStart: string; weekEnd: string; available: boolean; priceGhs: number }[]
  >([]);
  const [rate, setRate] = useState(0);
  const [weekStart, setWeekStart] = useState("");
  const [headline, setHeadline] = useState("");
  const [festiveTheme, setFestiveTheme] = useState("");
  const [payId, setPayId] = useState("");
  const [paymentRef, setPaymentRef] = useState("");
  const [busy, setBusy] = useState(false);

  const reload = () =>
    listMyAds()
      .then(setAds)
      .catch(() => undefined);

  useEffect(() => {
    void reload();
  }, []);

  useEffect(() => {
    getAdSlots(placement, restaurant.areaName)
      .then((r) => {
        setRate(r.rateGhs);
        setWeeks(r.weeks);
        const first = r.weeks.find((w) => w.available);
        setWeekStart(first?.weekStart || "");
      })
      .catch(() => toast.error("Could not load slots"));
  }, [placement, restaurant.areaName]);

  const book = async () => {
    if (!restaurant.verified) {
      toast.error("Shop must be verified before you advertise");
      return;
    }
    if (restaurant.disabled) {
      toast.error("Shop must be activated before you advertise");
      return;
    }
    if (!headline.trim() || !weekStart) {
      toast.error("Headline and week required");
      return;
    }
    setBusy(true);
    try {
      const res = await bookAd({
        placement,
        area: placement === "shop_list" ? restaurant.areaName : undefined,
        headline: headline.trim(),
        imageUrl: restaurant.imageUrl,
        festiveTheme: festiveTheme || undefined,
        weekStart,
      });
      const id = res.campaign?._id || res._id;
      toast.success(`Booked — pay ₵${rate} MoMo, then paste the ref`);
      setPayId(id);
      setHeadline("");
      setFestiveTheme("");
      void reload();
    } catch (e: any) {
      toast.error(e?.message || "Book failed");
    } finally {
      setBusy(false);
    }
  };

  const confirmPay = async () => {
    if (!payId || paymentRef.trim().length < 4) {
      toast.error("Paste MoMo reference");
      return;
    }
    setBusy(true);
    try {
      await payAd(payId, paymentRef.trim());
      toast.success("MoMo ref sent — admin will confirm before the advert goes live");
      setPayId("");
      setPaymentRef("");
      void reload();
    } catch (e: any) {
      toast.error(e?.message || "Pay failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mt-10 border-t border-ago-line pt-8">
      <p className="kicker">Advertise</p>
      <h2 className="mt-1 font-heading text-2xl font-semibold">Book a shelf</h2>
      <p className="mt-1 text-sm text-ago-muted">
        Rates are fixed. Pay by MoMo, paste the reference — admin confirms before it goes live.
      </p>

      {!restaurant.verified && (
        <p className="mt-3 rounded-2xl bg-ago-sand px-4 py-3 text-[15px]">
          Your shop is awaiting admin verification. You can browse rates; booking unlocks after
          verify.
        </p>
      )}
      {restaurant.verified && restaurant.disabled && (
        <p className="mt-3 rounded-2xl bg-ago-sand px-4 py-3 text-[15px]">
          Shop is deactivated by admin. Adverts stay locked until they activate you again.
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {PLACEMENTS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPlacement(p.id)}
            className={`min-h-11 rounded-xl border-2 px-4 text-[15px] font-bold ${
              placement === p.id ? "border-ago-green text-ago-green-deep" : "border-ago-line"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm tabular-nums">₵{rate.toFixed(2)} / week</p>

      <label className="mt-4 block text-sm">
        Headline
        <input
          className="mt-1 h-12 w-full rounded-xl border border-ago-line bg-white px-3.5 text-base"
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          placeholder="Waakye ready from 6am"
        />
      </label>

      <div className="mt-3">
        <FestiveBannerField
          value={festiveTheme}
          onChange={setFestiveTheme}
          noneLabel="None (use my shop photo)"
          selectClassName="mt-1 h-12 w-full rounded-xl border border-ago-line bg-white px-3.5 text-base"
        />
        {festiveTheme && placement !== "home_plate" && (
          <p className="mt-2 text-sm text-ago-ink">
            Only Home plate adverts show a banner picture. Choose Home plate if you want customers
            to see this one.
          </p>
        )}
      </div>

      <label className="mt-3 block min-w-0 text-sm">
        Week
        <div className="mt-2 flex max-h-48 flex-col gap-2 overflow-y-auto overflow-x-hidden pr-1">
          {weeks.map((w) => {
            const label = `${new Date(w.weekStart).toLocaleDateString()} – ${new Date(w.weekEnd).toLocaleDateString()}`;
            const selected = weekStart === w.weekStart;
            return (
              <button
                key={w.weekStart}
                type="button"
                disabled={!w.available}
                onClick={() => setWeekStart(w.weekStart)}
                className={`min-h-12 w-full min-w-0 rounded-xl border-2 px-3.5 text-left text-[15px] tabular-nums disabled:cursor-not-allowed disabled:opacity-40 ${
                  selected
                    ? "border-ago-green text-ago-green-deep"
                    : "border-ago-line text-ago-muted"
                }`}
              >
                <span className="block truncate">
                  {label}
                  {!w.available ? " (taken)" : ""}
                </span>
              </button>
            );
          })}
          {!weeks.length && (
            <p className="text-xs text-ago-muted">No weeks available for this placement.</p>
          )}
        </div>
      </label>

      <button
        type="button"
        disabled={busy || !restaurant.verified || Boolean(restaurant.disabled)}
        onClick={() => void book()}
        className="mt-4 w-full inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-5 text-[15px] font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
      >
        Book this week
      </button>

      {(payId || ads.some((a) => a.paymentStatus === "unpaid")) && (
        <div className="mt-4 space-y-2 border border-ago-line bg-white p-3">
          <p className="text-sm">Paste MoMo transaction reference</p>
          {!payId && (
            <select
              className="h-12 w-full rounded-xl border border-ago-line bg-white px-3.5 text-base"
              value={payId}
              onChange={(e) => setPayId(e.target.value)}
            >
              <option value="">Choose unpaid campaign</option>
              {ads
                .filter((a) => a.paymentStatus === "unpaid")
                .map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.headline}
                  </option>
                ))}
            </select>
          )}
          <input
            className="h-12 w-full rounded-xl border border-ago-line bg-white px-3.5 text-base"
            value={paymentRef}
            onChange={(e) => setPaymentRef(e.target.value)}
            placeholder="e.g. 1234567890"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => void confirmPay()}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-ago-green px-5 text-[15px] font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Confirm payment
          </button>
        </div>
      )}

      <ul className="mt-6 divide-y divide-ago-line">
        {ads.slice(0, 5).map((a) => (
          <li key={a._id} className="flex justify-between gap-3 py-3 text-sm">
            <span>
              {a.headline}
              <span className="block text-xs text-ago-muted">
                {a.placement} · {a.paymentStatus}
                {a.impressions != null ? ` · ${a.impressions} views` : ""}
              </span>
            </span>
            <span className="tabular-nums text-ago-muted">
              {a.priceGhs != null ? `₵${a.priceGhs}` : ""}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default BookAdPanel;
