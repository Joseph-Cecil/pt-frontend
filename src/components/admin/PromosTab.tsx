import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "react-query";
import { toast } from "sonner";
import { apiFetch } from "@/api/apiFetch";
import {
  staffBtn,
  staffCard,
  staffField,
  staffHeading,
  staffInput,
  staffLabel,
} from "@/components/staff/staffStyles";
import PromoBannerCard, { type BannerPromo } from "@/components/promo/PromoBannerCard";
import PromoModal from "@/components/promo/PromoModal";
import { cn } from "@/lib/utils";

export const PROMO_SERVICES = [
  { id: "shop", label: "Shop delivery" },
  { id: "gas", label: "Gas delivery" },
  { id: "wellness", label: "Wellness delivery" },
  { id: "static", label: "Send a rider" },
  { id: "bin", label: "Bin booking fee" },
] as const;

type ServiceId = (typeof PROMO_SERVICES)[number]["id"];

export type AdminPromo = {
  _id: string;
  name: string;
  code: string;
  discountPct: number;
  appliesTo: ServiceId[];
  isActive: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
  maxUses?: number | null;
  usesCount: number;
  showBanner: boolean;
  bannerMode: "template" | "image";
  bannerImageUrl?: string | null;
  bannerHeadline?: string;
  bannerMessage?: string;
  createdAt: string;
};

type Draft = {
  name: string;
  code: string;
  discountPct: string;
  appliesTo: ServiceId[];
  startsAt: string;
  endsAt: string;
  maxUses: string;
  isActive: boolean;
  showBanner: boolean;
  bannerMode: "template" | "image";
  bannerHeadline: string;
  bannerMessage: string;
};

const ALL_SERVICES = PROMO_SERVICES.map((s) => s.id);

const emptyDraft: Draft = {
  name: "",
  code: "",
  discountPct: "20",
  appliesTo: [...ALL_SERVICES],
  startsAt: "",
  endsAt: "",
  maxUses: "",
  isActive: true,
  showBanner: true,
  bannerMode: "template",
  bannerHeadline: "",
  bannerMessage: "",
};

/** ISO → value for <input type="datetime-local"> in the admin's local time. */
const toLocalInput = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const off = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
};

const draftFrom = (p: AdminPromo): Draft => ({
  name: p.name,
  code: p.code,
  discountPct: String(p.discountPct),
  appliesTo: p.appliesTo?.length ? p.appliesTo : [...ALL_SERVICES],
  startsAt: toLocalInput(p.startsAt),
  endsAt: toLocalInput(p.endsAt),
  maxUses: p.maxUses != null ? String(p.maxUses) : "",
  isActive: p.isActive,
  showBanner: p.showBanner,
  bannerMode: p.bannerMode || "template",
  bannerHeadline: p.bannerHeadline || "",
  bannerMessage: p.bannerMessage || "",
});

const payloadFrom = (d: Draft) => ({
  name: d.name.trim(),
  code: d.code.trim().toUpperCase(),
  discountPct: Number(d.discountPct),
  appliesTo: d.appliesTo,
  startsAt: d.startsAt ? new Date(d.startsAt).toISOString() : null,
  endsAt: d.endsAt ? new Date(d.endsAt).toISOString() : null,
  maxUses: d.maxUses.trim() === "" ? null : Number(d.maxUses),
  isActive: d.isActive,
  showBanner: d.showBanner,
  bannerMode: d.bannerMode,
  bannerHeadline: d.bannerHeadline,
  bannerMessage: d.bannerMessage,
});

const previewFrom = (d: Draft, editing: AdminPromo | null): BannerPromo => ({
  _id: editing?._id ?? "preview",
  name: d.name.trim() || "Promo name",
  code: d.code || "CODE",
  discountPct: Number(d.discountPct),
  appliesTo: d.appliesTo,
  endsAt: d.endsAt || null,
  bannerMode: d.bannerMode,
  bannerImageUrl: editing?.bannerImageUrl ?? null,
  bannerHeadline: d.bannerHeadline,
  bannerMessage: d.bannerMessage,
  updatedAt: "",
});

const sendJson = async (url: string, method: string, body?: unknown) => {
  const res = await apiFetch(url, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

export const promoStatus = (p: AdminPromo, now = Date.now()) => {
  if (!p.isActive) return { label: "Off", tone: "bg-ago-sand text-ago-muted" };
  if (p.startsAt && new Date(p.startsAt).getTime() > now)
    return { label: "Scheduled", tone: "bg-ago-sun-tint text-ago-ink" };
  if (p.endsAt && new Date(p.endsAt).getTime() <= now)
    return { label: "Ended", tone: "bg-ago-sand text-ago-muted" };
  if (p.maxUses != null && p.usesCount >= p.maxUses)
    return { label: "Used up", tone: "bg-ago-sand text-ago-muted" };
  return { label: "Live", tone: "bg-ago-green text-white" };
};

const Toggle = ({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) => (
  <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-ago-sand px-4 py-3">
    <span>
      <span className="block text-sm font-bold text-ago-ink">{label}</span>
      {hint && <span className="block text-xs text-ago-muted">{hint}</span>}
    </span>
    <span className="relative shrink-0">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="block h-7 w-12 rounded-full bg-ago-line transition-colors peer-checked:bg-ago-green peer-focus-visible:ring-4 peer-focus-visible:ring-ago-sun"
      />
      <span
        aria-hidden
        className="absolute left-1 top-1 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5"
      />
    </span>
  </label>
);

const PromoForm = ({
  initial,
  editing,
  onCancel,
  onSaved,
}: {
  initial: Draft;
  editing: AdminPromo | null;
  onCancel: () => void;
  onSaved: () => void;
}) => {
  const qc = useQueryClient();
  const [d, setD] = useState<Draft>(initial);
  const [uploading, setUploading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((prev) => ({ ...prev, [k]: v }));

  const save = useMutation(
    () =>
      editing
        ? sendJson(`/api/admin-order/promos/${editing._id}`, "PATCH", payloadFrom(d))
        : sendJson("/api/admin-order/promos", "POST", payloadFrom(d)),
    {
      onSuccess: () => {
        toast.success(editing ? "Promo updated" : "Promo created");
        qc.invalidateQueries("adminPromos");
        onSaved();
      },
      onError: (e: Error) => {
        toast.error(e.message);
      },
    }
  );

  const uploadImage = async (file: File) => {
    if (!editing) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Banner image must be under 5 MB");
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const res = await apiFetch(`/api/admin-order/promos/${editing._id}/banner-image`, {
        method: "POST",
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Upload failed");
      set("bannerMode", "image");
      toast.success("Banner image uploaded");
      qc.invalidateQueries("adminPromos");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const toggleService = (id: ServiceId) =>
    set(
      "appliesTo",
      d.appliesTo.includes(id) ? d.appliesTo.filter((s) => s !== id) : [...d.appliesTo, id]
    );

  const pct = Number(d.discountPct);
  const valid =
    d.name.trim().length > 0 &&
    /^[A-Z0-9_-]{3,24}$/.test(d.code.trim().toUpperCase()) &&
    Number.isFinite(pct) &&
    pct >= 1 &&
    pct <= 100 &&
    d.appliesTo.length > 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) save.mutate();
      }}
      className={cn(staffCard, "space-y-4")}
    >
      <h3 className={staffHeading}>{editing ? `Edit ${editing.code}` : "New promo"}</h3>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={staffField}>
          Promo name
          <input
            value={d.name}
            onChange={(e) => set("name", e.target.value)}
            maxLength={80}
            placeholder="Christmas Delivery Treat"
            className={staffInput}
            required
          />
        </label>
        <label className={staffField}>
          Code customers type
          <input
            value={d.code}
            onChange={(e) => set("code", e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))}
            maxLength={24}
            placeholder="XMAS30"
            className={cn(staffInput, "font-bold uppercase tracking-wide")}
            required
          />
        </label>
        <label className={staffField}>
          Discount off delivery / booking fee (%)
          <input
            type="number"
            min={1}
            max={100}
            inputMode="decimal"
            value={d.discountPct}
            onChange={(e) => set("discountPct", e.target.value)}
            className={cn(staffInput, "tabular-nums")}
            required
          />
        </label>
        <label className={staffField}>
          Max uses <span className="font-medium text-ago-muted">(blank = unlimited)</span>
          <input
            type="number"
            min={1}
            inputMode="numeric"
            value={d.maxUses}
            onChange={(e) => set("maxUses", e.target.value)}
            className={cn(staffInput, "tabular-nums")}
          />
        </label>
        <label className={staffField}>
          Starts <span className="font-medium text-ago-muted">(blank = now)</span>
          <input
            type="datetime-local"
            value={d.startsAt}
            onChange={(e) => set("startsAt", e.target.value)}
            className={staffInput}
          />
        </label>
        <label className={staffField}>
          Ends <span className="font-medium text-ago-muted">(blank = no end)</span>
          <input
            type="datetime-local"
            value={d.endsAt}
            onChange={(e) => set("endsAt", e.target.value)}
            className={staffInput}
          />
        </label>
      </div>

      <fieldset>
        <legend className={staffLabel}>Applies to</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {PROMO_SERVICES.map((s) => {
            const on = d.appliesTo.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggleService(s.id)}
                className={cn(
                  "h-11 rounded-full px-4 text-sm transition-colors",
                  on ? "bg-ago-green font-bold text-white" : "bg-ago-sand font-medium text-ago-ink"
                )}
              >
                {s.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-ago-muted">
          Only the delivery or booking fee is discounted — never item prices. Ago absorbs the
          discount; riders and collectors are paid on the full fee. Doesn't stack with the referral
          discount (the bigger one wins).
        </p>
      </fieldset>

      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle
          checked={d.isActive}
          onChange={(v) => set("isActive", v)}
          label="Active"
          hint="Customers can use the code"
        />
        <Toggle
          checked={d.showBanner}
          onChange={(v) => set("showBanner", v)}
          label="Show homepage popup"
          hint="Once per visit, newest live promo wins"
        />
      </div>

      {d.showBanner && (
        <div className="space-y-4 rounded-2xl border border-ago-line p-4">
          <p className={staffLabel}>Homepage banner</p>
          <div className="flex gap-2" role="radiogroup" aria-label="Banner type">
            {(["template", "image"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={d.bannerMode === m}
                onClick={() => set("bannerMode", m)}
                className={cn(
                  "h-11 rounded-full px-4 text-sm transition-colors",
                  d.bannerMode === m
                    ? "bg-ago-ink font-bold text-white"
                    : "bg-ago-sand font-medium text-ago-ink"
                )}
              >
                {m === "template" ? "Ago template" : "Upload my own"}
              </button>
            ))}
          </div>

          {d.bannerMode === "template" ? (
            <div className="grid gap-4">
              <label className={staffField}>
                Headline <span className="font-medium text-ago-muted">(blank = promo name)</span>
                <input
                  value={d.bannerHeadline}
                  onChange={(e) => set("bannerHeadline", e.target.value)}
                  maxLength={80}
                  className={staffInput}
                />
              </label>
              <label className={staffField}>
                Message <span className="font-medium text-ago-muted">(optional)</span>
                <textarea
                  value={d.bannerMessage}
                  onChange={(e) => set("bannerMessage", e.target.value)}
                  maxLength={240}
                  rows={2}
                  placeholder="Use it on food, gas, errands and bin pickups this week."
                  className={cn(staffInput, "h-auto py-3")}
                />
              </label>
            </div>
          ) : editing ? (
            <div className="space-y-3">
              {editing.bannerImageUrl && (
                <img
                  src={editing.bannerImageUrl}
                  alt="Current banner"
                  className="max-h-56 w-full rounded-2xl object-contain bg-ago-sand"
                />
              )}
              <label className={cn(staffBtn.secondary, "cursor-pointer")}>
                {uploading
                  ? "Uploading…"
                  : editing.bannerImageUrl
                    ? "Replace image"
                    : "Upload image"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void uploadImage(f);
                    e.target.value = "";
                  }}
                />
              </label>
              <p className="text-xs text-ago-muted">
                JPG, PNG or WebP, up to 5 MB. Portrait or square works best on phones.
              </p>
            </div>
          ) : (
            <p className="text-sm text-ago-muted">
              Save the promo first, then edit it to upload a banner image.
            </p>
          )}

          <section aria-label="Preview" className="space-y-3 border-t border-ago-line pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className={staffLabel}>Preview</p>
              <button
                type="button"
                onClick={() => setPlaying(true)}
                className={cn(staffBtn.compact, "bg-ago-sand text-ago-ink")}
              >
                Play popup
              </button>
            </div>
            <div className="-mx-4 flex justify-center bg-ago-sand p-1.5 sm:mx-0 sm:rounded-2xl sm:p-6">
              <PromoBannerCard preview promo={previewFrom(d, editing)} />
            </div>
          </section>
          {playing && (
            <PromoModal preview promo={previewFrom(d, editing)} onClose={() => setPlaying(false)} />
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={!valid || save.isLoading} className={staffBtn.primary}>
          {save.isLoading ? "Saving…" : editing ? "Save changes" : "Create promo"}
        </button>
        <button type="button" onClick={onCancel} className={staffBtn.secondary}>
          Cancel
        </button>
      </div>
    </form>
  );
};

const PromosTab = () => {
  const qc = useQueryClient();
  const [formFor, setFormFor] = useState<"new" | string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const { data, isLoading } = useQuery("adminPromos", async () => {
    const res = await apiFetch("/api/admin-order/promos");
    if (!res.ok) throw new Error("Failed to load promos");
    return (await res.json()) as { promos: AdminPromo[] };
  });
  const promos = data?.promos ?? [];

  const patch = useMutation(
    ({ id, body }: { id: string; body: Partial<AdminPromo> }) =>
      sendJson(`/api/admin-order/promos/${id}`, "PATCH", body),
    {
      onSuccess: () => qc.invalidateQueries("adminPromos"),
      onError: (e: Error) => {
        toast.error(e.message);
      },
    }
  );
  const remove = useMutation((id: string) => sendJson(`/api/admin-order/promos/${id}`, "DELETE"), {
    onSuccess: () => {
      toast.success("Promo deleted");
      setConfirmDelete(null);
      qc.invalidateQueries("adminPromos");
    },
    onError: (e: Error) => {
      toast.error(e.message);
    },
  });

  const editing = formFor && formFor !== "new" ? promos.find((p) => p._id === formFor) ?? null : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className={staffHeading}>Promos</h2>
          <p className="text-sm text-ago-muted">
            Percentage off delivery and booking fees, with an optional homepage popup.
          </p>
        </div>
        {formFor === null && (
          <button type="button" onClick={() => setFormFor("new")} className={staffBtn.primary}>
            New promo
          </button>
        )}
      </div>

      {formFor !== null && (
        <PromoForm
          key={formFor}
          initial={editing ? draftFrom(editing) : emptyDraft}
          editing={editing}
          onCancel={() => setFormFor(null)}
          onSaved={() => setFormFor(null)}
        />
      )}

      {isLoading ? (
        <p className="text-sm text-ago-muted">Loading promos…</p>
      ) : promos.length === 0 ? (
        <div className={cn(staffCard, "text-center text-sm text-ago-muted")}>
          No promos yet. Create one to start a discount.
        </div>
      ) : (
        <ul className="space-y-3">
          {promos.map((p) => {
            const status = promoStatus(p);
            return (
              <li key={p._id} className={staffCard}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-ago-ink px-2.5 py-1 font-mono text-sm font-bold tracking-wide text-ago-sun">
                        {p.code}
                      </span>
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", status.tone)}>
                        {status.label}
                      </span>
                      {p.showBanner && (
                        <span className="rounded-full bg-ago-sun-tint px-2.5 py-0.5 text-xs font-bold text-ago-ink">
                          Popup {p.bannerMode === "image" ? "· image" : "· template"}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 font-bold text-ago-ink">{p.name}</p>
                    <p className="text-sm tabular-nums text-ago-muted">
                      {p.discountPct}% off ·{" "}
                      {p.appliesTo.length === ALL_SERVICES.length
                        ? "all services"
                        : p.appliesTo
                            .map((s) => PROMO_SERVICES.find((x) => x.id === s)?.label ?? s)
                            .join(", ")}{" "}
                      · used {p.usesCount}
                      {p.maxUses != null ? ` / ${p.maxUses}` : ""}
                      {p.endsAt ? ` · ends ${new Date(p.endsAt).toLocaleString()}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={patch.isLoading}
                      onClick={() => patch.mutate({ id: p._id, body: { isActive: !p.isActive } })}
                      className={cn(staffBtn.compact, "bg-ago-sand text-ago-ink")}
                    >
                      {p.isActive ? "Turn off" : "Turn on"}
                    </button>
                    <button
                      type="button"
                      disabled={patch.isLoading}
                      onClick={() => patch.mutate({ id: p._id, body: { showBanner: !p.showBanner } })}
                      className={cn(staffBtn.compact, "bg-ago-sand text-ago-ink")}
                    >
                      {p.showBanner ? "Hide popup" : "Show popup"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormFor(p._id)}
                      className={cn(staffBtn.compact, "bg-ago-green text-white")}
                    >
                      Edit
                    </button>
                    {confirmDelete === p._id ? (
                      <>
                        <button
                          type="button"
                          disabled={remove.isLoading}
                          onClick={() => remove.mutate(p._id)}
                          className={cn(staffBtn.compact, "bg-ago-red text-white")}
                        >
                          {remove.isLoading ? "Deleting…" : "Confirm delete"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(null)}
                          className={cn(staffBtn.compact, "bg-ago-sand text-ago-ink")}
                        >
                          Keep
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(p._id)}
                        className={cn(staffBtn.compact, "border-2 border-ago-red text-ago-red-deep")}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default PromosTab;
