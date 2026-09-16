import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/auth/AuthProvider";
import { useUpdateMyUser } from "@/api/MyUserApi";
import {
  getUserSettings,
  updateUserSettings,
  UserSettings,
} from "@/api/settingsApi";
import apiClient from "@/lib/apiClient";

const SettingsPage = () => {
  const { user, token, isAuthenticated } = useAuth();
  const { updateUser, isLoading: savingProfile } = useUpdateMyUser();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phoneNumber || "");
  const [loading, setLoading] = useState(true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const isStaff = Boolean(user?.role && user.role !== "customer");

  useEffect(() => {
    if (!token) return;
    setName(user?.name || "");
    setPhone(user?.phoneNumber || "");
    getUserSettings(token)
      .then(setSettings)
      .catch(() => toast.error("Failed to load settings"))
      .finally(() => setLoading(false));
  }, [token, user]);

  if (!isAuthenticated) return <Navigate to="/login?returnTo=/settings" replace />;

  const patchSettings = async (updates: Partial<UserSettings>) => {
    if (!token || !settings) return;
    try {
      const next = await updateUserSettings(token, updates);
      setSettings(next);
      toast.success("Saved");
    } catch {
      toast.error("Could not save settings");
    }
  };

  const saveProfile = async () => {
    try {
      await updateUser({
        name: name.trim(),
        phoneNumber: phone.trim(),
        areaName: user?.areaName || "",
        streetName: user?.streetName || "",
        houseNumber: user?.houseNumber || "",
        homeAreaId: user?.homeAreaId,
      });
    } catch {
      /* toast from hook */
    }
  };

  const changePassword = async () => {
    if (!token) return;
    try {
      await apiClient.post(
        "/api/auth/change-password",
        { currentPassword, newPassword },
        { token }
      );
      toast.success("Password updated");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err: any) {
      toast.error(err?.message || "Could not change password");
    }
  };

  const channels = settings?.channels || {
    whatsappOrderUpdates: true,
    push: true,
    whatsappVendorOffers: false,
    sms: false,
  };

  if (loading) {
    return <div className="bg-paper px-4 py-16 text-center text-ink">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-xl space-y-8 text-ink">
        <div>
          <p className="kicker">Settings</p>
          <h1 className="font-heading text-3xl font-semibold">How we reach you</h1>
        </div>

        <section className="space-y-3">
          <h2 className="font-heading text-xl font-semibold">Account</h2>
          <label className="block text-sm">
            Name
            <input
              className="mt-1 h-11 w-full rounded-[4px] border border-divider bg-white px-3"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Phone
            <input
              className="mt-1 h-11 w-full rounded-[4px] border border-divider bg-white px-3"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>
          <button
            type="button"
            disabled={savingProfile}
            onClick={() => void saveProfile()}
            className="flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep"
          >
            {savingProfile ? "Saving…" : "Save Changes"}
          </button>
          <Link to="/places" className="block text-sm text-gold-deep">
            Saved places →
          </Link>
        </section>

        <section className="space-y-4">
          <h2 className="font-heading text-xl font-semibold">How we reach you</h2>
          {(
            [
              ["whatsappOrderUpdates", "WhatsApp order updates"],
              ["push", "Push notifications"],
              ["whatsappVendorOffers", "WhatsApp vendor offers"],
              ["sms", "SMS"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-3 text-sm">
              <span>{label}</span>
              <input
                type="checkbox"
                checked={Boolean(channels[key])}
                onChange={(e) =>
                  void patchSettings({
                    channels: { ...channels, [key]: e.target.checked },
                  })
                }
              />
            </label>
          ))}
        </section>

        <section className="space-y-4">
          <h2 className="font-heading text-xl font-semibold">App</h2>
          <label className="flex items-center justify-between gap-3 text-sm">
            <span>Data saver</span>
            <input
              type="checkbox"
              checked={Boolean(settings?.dataSaver)}
              onChange={(e) => void patchSettings({ dataSaver: e.target.checked })}
            />
          </label>
          <label className="flex items-center justify-between gap-3 text-sm">
            <span>Hide wellness orders from my history</span>
            <input
              type="checkbox"
              checked={Boolean(settings?.hideWellnessOrders)}
              onChange={(e) => void patchSettings({ hideWellnessOrders: e.target.checked })}
            />
          </label>
          <p className="text-xs text-ink/55">Language stays English until we ship translations.</p>
        </section>

        {isStaff && (
          <section className="space-y-3">
            <h2 className="font-heading text-xl font-semibold">Security</h2>
            <label className="block text-sm">
              Current password
              <input
                type="password"
                className="mt-1 h-11 w-full rounded-[4px] border border-divider bg-white px-3"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </label>
            <label className="block text-sm">
              New password
              <input
                type="password"
                className="mt-1 h-11 w-full rounded-[4px] border border-divider bg-white px-3"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </label>
            <button
              type="button"
              onClick={() => void changePassword()}
              className="flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep"
            >
              Change password
            </button>
          </section>
        )}
    </div>
  );
};

export default SettingsPage;
