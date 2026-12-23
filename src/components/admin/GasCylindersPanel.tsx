import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Flame } from "lucide-react";
import { useGetSettings, useUpdateSettings } from "@/api/AdminApi";

type CylinderRow = { size: string; fullPriceGhs: string };

const DEFAULT_CYLINDERS: CylinderRow[] = [
  { size: "3kg", fullPriceGhs: "25" },
  { size: "6kg", fullPriceGhs: "50" },
  { size: "12.5kg", fullPriceGhs: "120" },
  { size: "25kg", fullPriceGhs: "230" },
  { size: "50kg", fullPriceGhs: "450" },
];

/**
 * Admin editor for gas cylinder sizes and full-fill prices.
 * Shown at the top of the Gas orders list (Services tab) so it is
 * always visible where gas orders are managed. Saved values live in
 * Settings and feed the customer Gas refill page live.
 */
const GasCylindersPanel = () => {
  const { data: settings } = useGetSettings();
  const { update: updateSettings } = useUpdateSettings();
  const [cylinders, setCylinders] = useState<CylinderRow[]>(DEFAULT_CYLINDERS);
  const [newSize, setNewSize] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (
      Array.isArray(settings?.gasCylinderPricesGhs) &&
      settings.gasCylinderPricesGhs.length > 0
    ) {
      setCylinders(
        settings.gasCylinderPricesGhs.map((c: { size: string; fullPriceGhs: number }) => ({
          size: String(c.size),
          fullPriceGhs: String(c.fullPriceGhs),
        }))
      );
    }
  }, [settings]);

  const save = async () => {
    if (!settings) {
      toast.error("Settings are still loading — try again in a moment");
      return;
    }
    const cleaned = cylinders
      .map((c) => ({ size: c.size.trim(), fullPriceGhs: Number(c.fullPriceGhs) }))
      .filter((c) => c.size && Number.isFinite(c.fullPriceGhs) && c.fullPriceGhs > 0);
    if (cleaned.length === 0) {
      toast.error("Keep at least one cylinder size with a positive full-fill price");
      return;
    }
    setSaving(true);
    try {
      await updateSettings({ gasCylinderPricesGhs: cleaned });
      toast.success("Gas cylinder prices saved");
    } catch {
      toast.error("Could not save gas cylinder prices");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "h-11 rounded-xl border border-ago-line bg-white px-3 text-sm tabular-nums outline-none focus:border-ago-green";

  return (
    <section
      className="mt-5 rounded-[22px] border border-ago-line bg-ago-sand/60 p-4 sm:p-5"
      aria-label="Gas cylinder sizes and full-fill prices"
    >
      <h3 className="flex items-center gap-2 font-heading text-lg font-semibold text-ago-ink">
        <Flame className="size-5 text-ago-green" aria-hidden />
        Gas cylinders — sizes &amp; full-fill prices
      </h3>
      <p className="mt-1 text-sm text-ago-ink/60">
        Customers see these sizes and full prices live on the Gas refill page. Edit a price,
        add a new size, or remove one, then save.
      </p>

      {!settings ? (
        <p className="mt-3 text-sm text-ago-ink/60">Loading cylinder prices…</p>
      ) : (
        <>
          <div className="mt-4 space-y-2.5">
            {cylinders.map((c, idx) => (
              <div key={`${c.size}-${idx}`} className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  aria-label="Cylinder size"
                  placeholder="e.g. 12.5kg"
                  className={`${inputClass} w-32 font-medium`}
                  value={c.size}
                  onChange={(e) =>
                    setCylinders((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, size: e.target.value } : row))
                    )
                  }
                />
                <div className="flex items-center gap-1.5">
                  <span className="text-sm text-ago-ink/60">Full ₵</span>
                  <input
                    type="number"
                    min={1}
                    inputMode="decimal"
                    aria-label="Full fill price in GHS"
                    className={`${inputClass} w-28`}
                    value={c.fullPriceGhs}
                    onChange={(e) =>
                      setCylinders((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, fullPriceGhs: e.target.value } : row
                        )
                      )
                    }
                  />
                </div>
                <button
                  type="button"
                  className="h-11 rounded-xl border border-ago-line bg-white px-3 text-xs font-semibold text-ago-ink/60 hover:border-ago-red hover:text-ago-red disabled:opacity-40"
                  onClick={() => setCylinders((prev) => prev.filter((_, i) => i !== idx))}
                  disabled={cylinders.length <= 1}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ago-line pt-4">
            <input
              type="text"
              placeholder="New size (e.g. 14.5kg)"
              aria-label="New cylinder size"
              className={`${inputClass} w-44`}
              value={newSize}
              onChange={(e) => setNewSize(e.target.value)}
            />
            <input
              type="number"
              min={1}
              inputMode="decimal"
              placeholder="Full price (₵)"
              aria-label="New cylinder full-fill price in GHS"
              className={`${inputClass} w-36`}
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
            />
            <button
              type="button"
              className="h-11 rounded-xl border border-ago-line bg-white px-4 text-sm font-semibold text-ago-ink hover:border-ago-green hover:text-ago-green-deep"
              onClick={() => {
                const size = newSize.trim();
                const price = Number(newPrice);
                if (!size || !Number.isFinite(price) || price <= 0) {
                  toast.error("Enter a cylinder size and positive full-fill price");
                  return;
                }
                if (cylinders.some((c) => c.size.trim().toLowerCase() === size.toLowerCase())) {
                  toast.error("That cylinder size already exists");
                  return;
                }
                setCylinders((prev) => [...prev, { size, fullPriceGhs: String(price) }]);
                setNewSize("");
                setNewPrice("");
              }}
            >
              Add size
            </button>
          </div>

          <button
            type="button"
            disabled={!settings || saving}
            onClick={() => void save()}
            className="mt-4 inline-flex min-h-12 items-center justify-center rounded-xl bg-ago-green px-5 text-[15px] font-bold text-white transition-transform hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save gas cylinder prices"}
          </button>
        </>
      )}
    </section>
  );
};

export default GasCylindersPanel;
