import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useGetSettings, useUpdateSettings } from "@/api/AdminApi";
import { crossAreaFeeKey } from "@/utils/deliveryFees";
import ResponsiveTable from "@/components/staff/ResponsiveTable";
import { StaffSkeleton } from "@/components/staff/StaffUi";
import { staffField, staffInput } from "@/components/staff/staffStyles";
import { cn } from "@/lib/utils";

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
      <section className="rounded-[20px] border border-ago-line bg-white px-4 py-4">
        <h3 className="font-heading text-lg font-semibold">Cross-area delivery fees</h3>
        <StaffSkeleton className="mt-3" rows={2} />
      </section>
    );
  }

  return (
    <section className="rounded-[20px] border border-ago-line bg-white px-4 py-4">
      <h3 className="font-heading text-lg font-semibold">Cross-area delivery fees</h3>
      <p className="mt-1 text-sm text-ago-muted">
        Same-area deliveries use the <strong>default delivery fee</strong> above. Set what to
        charge when the shop is in one neighbourhood and the customer is in another (buy from →
        deliver to).
      </p>

      <ResponsiveTable
        className="mt-4"
        caption="Cross-area delivery fees"
        rows={pairs}
        rowKey={(pair) => pair.key}
        pageSize={12}
        columns={[
          {
            key: "route",
            header: "Buy from → deliver to",
            primary: true,
            cell: ({ from, to }) => (
              <>
                {from.name} <span className="text-ago-muted">→</span> {to.name}
              </>
            ),
          },
        ]}
        actions={({ key, from, to }) => (
          <label className={cn(staffField, "text-left md:w-36")}>
            <span className="md:sr-only">Fee (₵)</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={30}
              step={1}
              aria-label={`Fee from ${from.name} to ${to.name}`}
              className={cn(staffInput, "tabular-nums md:h-11")}
              value={draft[key] ?? ""}
              onChange={(e) => setDraft((prev) => ({ ...prev, [key]: e.target.value }))}
            />
          </label>
        )}
      />

      <button
        type="button"
        disabled={saving}
        className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-ago-green px-5 text-[15px] sm:w-auto font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
        onClick={() => void save()}
      >
        {saving ? "Saving…" : "Save cross-area fees"}
      </button>
    </section>
  );
};

export default CrossAreaFeesPanel;
