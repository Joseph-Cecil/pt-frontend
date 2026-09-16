import { useAddresses, useDeleteAddress, useSaveAddress, SavedAddress } from "@/api/MeApi";
import { useGetAreas } from "@/api/RestaurantApi";
import { useAuth } from "@/auth/AuthProvider";
import { Navigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "sonner";

const inputClass =
  "mt-1 h-11 w-full rounded-[4px] border border-divider bg-white px-3 text-ink outline-none focus-visible:ring-2 focus-visible:ring-gold";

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
  };

  return (
    <div className="mx-auto max-w-xl text-ink">
        <p className="kicker">Places</p>
        <h1 className="font-heading text-3xl font-semibold">Where we find you</h1>
        <p className="mt-1 text-sm text-ink/70">Landmarks beat house numbers in Accra.</p>

        <div className="mt-6 divide-y divide-divider border-y border-divider">
          {isLoading ? (
            <p className="py-6 text-sm text-ink/60">Loading…</p>
          ) : addresses.length === 0 ? (
            <p className="py-6 text-sm text-ink/60">No saved places yet.</p>
          ) : (
            addresses.map((a) => (
              <div key={a._id} className="flex items-start justify-between gap-3 py-3.5">
                <div>
                  <p className="font-heading text-lg font-semibold">
                    {a.label}
                    {a.isDefault ? (
                      <span className="ml-2 text-xs font-normal text-gold-deep">Default</span>
                    ) : null}
                  </p>
                  <p className="text-sm text-ink/70">
                    {a.houseNumber} {a.streetName}, {a.areaName}
                  </p>
                  {a.landmark && <p className="text-xs text-ink/55">{a.landmark}</p>}
                </div>
                <div className="flex gap-2 text-sm">
                  <button type="button" className="text-gold-deep" onClick={() => edit(a)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="text-ink/50"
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

        <form onSubmit={onSubmit} className="mt-8 space-y-3">
          <h2 className="font-heading text-xl font-semibold">
            {editingId ? "Edit place" : "Add a place"}
          </h2>
          <label className="block text-sm">
            Label
            <input
              className={inputClass}
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              required
            />
          </label>
          <label className="block text-sm">
            Area
            <select
              className={inputClass}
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
          <label className="block text-sm">
            Street
            <input
              className={inputClass}
              value={form.streetName}
              onChange={(e) => setForm({ ...form, streetName: e.target.value })}
              required
            />
          </label>
          <label className="block text-sm">
            House / flat
            <input
              className={inputClass}
              value={form.houseNumber}
              onChange={(e) => setForm({ ...form, houseNumber: e.target.value })}
              required
            />
          </label>
          <label className="block text-sm">
            Landmark
            <input
              className={inputClass}
              value={form.landmark}
              onChange={(e) => setForm({ ...form, landmark: e.target.value })}
              placeholder="Blue gate near the mosque"
            />
          </label>
          <label className="block text-sm">
            Note for rider
            <input
              className={inputClass}
              value={form.riderNote}
              onChange={(e) => setForm({ ...form, riderNote: e.target.value })}
              placeholder="Call when you reach the junction"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
            />
            Default place
          </label>
          <button
            type="submit"
            disabled={saving}
            className="flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep disabled:opacity-50"
          >
            {saving ? "Saving…" : editingId ? "Update place" : "Save place"}
          </button>
        </form>
    </div>
  );
};

export default PlacesPage;
