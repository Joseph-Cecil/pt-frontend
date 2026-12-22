import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useGetSettings, useUpdateSettings } from "@/api/AdminApi";
import { crossAreaFeeKey } from "@/utils/deliveryFees";

type AreaRef = { slug: string; name: string };

/**
 * Admin editor for same-area base fee (via parent) + every cross-area hop.
 * Keys are "fromSlug:toSlug" — from = shop area, to = customer deliver-to.
 */
const CrossAreaFeesPanel = () => {
  const { data: settings } = useGetSettings();
  const { update: updateSettings } = useUpdateSettings();
  const areas: AreaRef[] = settings?.launchAreas || [];
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const src = (settings?.crossAreaFeesGhs || {}) as Record<string, number>;
    const next: Record<string, string> = {};
    for (const [k, v] of Object.entries(src)) {
      next[k] = String(v);
    }
    setDraft(next);
  }, [settings?.crossAreaFeesGhs]);

  const pairs = useMemo(() => {
    const rows: Array<{ key: string; from: AreaRef; to: AreaRef }> = [];
    for (const from of areas) {
      for (const to of areas) {
        if (from.slug === to.slug) continue;
        rows.push({
          key: crossAreaFeeKey(from.slug, to.slug),
          from,
          to,
        });
      }
    }
    return rows;
  }, [areas]);

  const save = async () => {
    const payload: Record<string, number> = {};
    for (const { key } of pairs) {
      const n = Number(draft[key]);
      if (!Number.isFinite(n) || n < 1 || n > 30) {
        toast.error(`Enter a fee between ₵1–₵30 for ${key.replace(":", " → ")}`);
        return;
      }
      payload[key] = Math.round(n * 100) / 100;
    }
    setSaving(true);
    try {
      await updateSettings({
        ...settings,
        crossAreaFeesGhs: payload,
      });
      toast.success("Cross-area delivery fees saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (!areas.length) {
    return (
      <section className="rounded-[4px] border border-ago-line bg-white px-4 py-4">
        <h3 className="font-heading text-lg font-semibold">Cross-area delivery fees</h3>
        <p className="mt-1 text-sm text-ago-ink/60">Loading launch areas…</p>
      </section>
    );
  }

  return (
    <section className="rounded-[4px] border border-ago-line bg-white px-4 py-4">
      <h3 className="font-heading text-lg font-semibold">Cross-area delivery fees</h3>
      <p className="mt-1 text-sm text-ago-ink/65">
        Same-area deliveries use the <strong>default delivery fee</strong> above. Set what to
        charge when the shop is in one neighbourhood and the customer is in another (buy from →
        deliver to).
      </p>

      <div className="mt-4 overflow-x-auto border border-ago-line">
        <table className="w-full min-w-[28rem] text-left text-sm">
          <thead className="border-b border-ago-line bg-white/80 text-xs uppercase tracking-wide text-ago-ink/50">
            <tr>
              <th className="px-3 py-2 font-normal">Buy from (shop)</th>
              <th className="px-3 py-2 font-normal">Deliver to</th>
              <th className="px-3 py-2 font-normal tabular-nums">Fee ₵</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ago-line">
            {pairs.map(({ key, from, to }) => (
              <tr key={key}>
                <td className="px-3 py-2">{from.name}</td>
                <td className="px-3 py-2">{to.name}</td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min={1}
                    max={30}
                    step={1}
                    className="h-9 w-24 rounded-[4px] border border-ago-line px-2 tabular-nums"
                    value={draft[key] ?? ""}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        type="button"
        disabled={saving}
        className="mt-4 h-11 border border-ago-green px-4 font-heading font-semibold text-ago-green-deep disabled:opacity-50"
        onClick={() => void save()}
      >
        {saving ? "Saving…" : "Save cross-area fees"}
      </button>
    </section>
  );
};

export default CrossAreaFeesPanel;
