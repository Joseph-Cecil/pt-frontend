import { useAddresses, useDeleteAddress, useSaveAddress, SavedAddress } from "@/api/MeApi";
import { useGetAreas } from "@/api/RestaurantApi";
import { useAuth } from "@/auth/AuthProvider";
import { Navigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "sonner";
import { MapPin, Star } from "lucide-react";
import AccountShell from "@/components/account/AccountShell";
import { ToggleRow } from "@/components/service/ServiceUi";
import { cardClass, fieldClass, labelClass, redButtonClass } from "@/lib/formStyles";
import { cn } from "@/lib/utils";

const emptyForm = {
  label: "Home",
  areaName: "",
  streetName: "",
  houseNumber: "",
  landmark: "",
  riderNote: "",
  isDefault: false,
};

const PlacesPage = () => {
  const { isAuthenticated } = useAuth();
  const { data: addresses = [], isLoading } = useAddresses();
  const { areas = [] } = useGetAreas();
  const { mutateAsync: save, isLoading: saving } = useSaveAddress();
  const { mutateAsync: remove } = useDeleteAddress();
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | undefined>();

  if (!isAuthenticated) return <Navigate to="/login?returnTo=/places" replace />;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save({ ...form, _id: editingId });
      toast.success(editingId ? "Place updated" : "Place saved");
      setForm(emptyForm);
      setEditingId(undefined);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save");
    }
  };

  const edit = (a: SavedAddress) => {
    setEditingId(a._id);
    setForm({
      label: a.label,
      areaName: a.areaName,
      streetName: a.streetName,
      houseNumber: a.houseNumber,
      landmark: a.landmark || "",
      riderNote: a.riderNote || "",
      isDefault: Boolean(a.isDefault),
    });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById("place-form")
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const cancelEdit = () => {
    setEditingId(undefined);
    setForm(emptyForm);
  };

  return (
    <AccountShell title="Places" subtitle="Where we find you. Landmarks beat house numbers in Accra.">
      <div className="mt-6 space-y-2.5">
        {isLoading ? (
          <div className="space-y-2.5 motion-safe:animate-pulse" aria-busy="true">
            <p className="sr-only">Loading…</p>
            {[0, 1].map((i) => (
              <div key={i} className="h-24 rounded-[22px] bg-ago-sand" aria-hidden />
            ))}
          </div>
        ) : addresses.length === 0 ? (
          <p className="rounded-[22px] bg-ago-sand px-5 py-6 text-center text-[15px] text-ago-muted">
            No saved places yet. Add your first one below.
          </p>
        ) : (
          addresses.map((a) => (
            <div
              key={a._id}
              className={cn(
                "flex items-start gap-3 rounded-[22px] border p-4",
                editingId === a._id ? "border-ago-green bg-ago-green-tint/40" : "border-ago-line"
              )}
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ago-green-tint text-ago-green-deep">
                <MapPin className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-bold">
                  {a.label}
                  {a.isDefault && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-ago-green px-2 py-0.5 text-xs font-bold text-white">
                      <Star className="size-3 fill-current" aria-hidden />
                      Default
                    </span>
                  )}
                </p>
                <p className="text-[15px] text-ago-muted">
                  {a.houseNumber} {a.streetName}, {a.areaName}
                </p>
                {a.landmark && <p className="text-sm text-ago-muted">{a.landmark}</p>}
              </div>
              <div className="flex shrink-0 flex-col items-end sm:flex-row sm:gap-1">
                <button
                  type="button"
                  className="h-10 px-2 text-sm font-bold text-ago-green hover:text-ago-green-deep"
                  onClick={() => edit(a)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="h-10 px-2 text-sm font-bold text-ago-muted hover:text-ago-ink"
                  onClick={async () => {
                    await remove(a._id);
                    toast.success("Removed");
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <form id="place-form" onSubmit={onSubmit} className={cn(cardClass, "mt-6 scroll-mt-24")}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold tracking-[-0.02em]">
            {editingId ? "Edit place" : "Add a place"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="h-11 text-sm font-bold text-ago-muted hover:text-ago-ink"
            >
              Cancel
            </button>
          )}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            Label
            <input
              className={fieldClass}
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              placeholder="Home, Work, Mum's place"
              required
            />
          </label>
          <label className={labelClass}>
            Area
            <select
              className={cn(fieldClass, "font-bold")}
              value={form.areaName}
              onChange={(e) => setForm({ ...form, areaName: e.target.value })}
              required
            >
              <option value="">Pick area</option>
              {areas.map((a: string) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Street
            <input
              className={fieldClass}
              value={form.streetName}
              onChange={(e) => setForm({ ...form, streetName: e.target.value })}
              required
            />
          </label>
          <label className={labelClass}>
            House / flat
            <input
              className={fieldClass}
              value={form.houseNumber}
              onChange={(e) => setForm({ ...form, houseNumber: e.target.value })}
              required
            />
          </label>
          <label className={cn(labelClass, "sm:col-span-2")}>
            Landmark
            <input
              className={fieldClass}
              value={form.landmark}
              onChange={(e) => setForm({ ...form, landmark: e.target.value })}
              placeholder="Blue gate near the mosque"
            />
          </label>
          <label className={cn(labelClass, "sm:col-span-2")}>
            Note for rider
            <input
              className={fieldClass}
              value={form.riderNote}
              onChange={(e) => setForm({ ...form, riderNote: e.target.value })}
              placeholder="Call when you reach the junction"
            />
          </label>
        </div>
        <ToggleRow
          className="mt-4"
          icon={Star}
          title="Default place"
          description="Used first at checkout"
          checked={form.isDefault}
          onChange={(next) => setForm({ ...form, isDefault: next })}
        />
        <button type="submit" disabled={saving} className={cn(redButtonClass, "mt-4")}>
          {saving ? "Saving…" : editingId ? "Update place" : "Save place"}
        </button>
      </form>
    </AccountShell>
  );
};

export default PlacesPage;
