import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { Bell, EyeOff, Gauge, MapPin, Megaphone, MessageCircle, MessageSquare } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { useUpdateMyUser } from "@/api/MyUserApi";
import {
  getUserSettings,
  updateUserSettings,
  UserSettings,
} from "@/api/settingsApi";
import apiClient from "@/lib/apiClient";
import AccountShell from "@/components/account/AccountShell";
import { ToggleRow } from "@/components/service/ServiceUi";
import { cardClass, fieldClass, labelClass, redButtonClass } from "@/lib/formStyles";
import { cn } from "@/lib/utils";

const CHANNELS = [
  ["whatsappOrderUpdates", "WhatsApp order updates", "Status messages for every order", MessageCircle],
  ["push", "Push notifications", "Alerts on this phone", Bell],
  ["whatsappVendorOffers", "WhatsApp vendor offers", "Deals from shops near you", Megaphone],
  ["sms", "SMS", "Text messages when WhatsApp is off", MessageSquare],
] as const;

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
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Could not change password");
    }
  };

  const channels = settings?.channels || {
    whatsappOrderUpdates: true,
    push: true,
    whatsappVendorOffers: false,
    sms: false,
  };

  if (loading) {
    return (
      <AccountShell title="Settings">
        <div className="mt-6 space-y-4 motion-safe:animate-pulse" aria-busy="true">
          <p className="sr-only">Loading…</p>
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-40 rounded-[22px] bg-ago-sand" aria-hidden />
          ))}
        </div>
      </AccountShell>
    );
  }

  return (
    <AccountShell title="Settings" subtitle="Your details, and how we reach you.">
      <div className="mt-6 space-y-4">
        <section className={cardClass}>
          <h2 className="font-display text-xl font-extrabold tracking-[-0.02em]">Account</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Name
              <input
                className={fieldClass}
                value={name}
                autoComplete="name"
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className={labelClass}>
              Phone
              <input
                className={cn(fieldClass, "tabular-nums")}
                value={phone}
                inputMode="tel"
                autoComplete="tel"
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
          </div>
          <button
            type="button"
            disabled={savingProfile}
            onClick={() => void saveProfile()}
            className={cn(redButtonClass, "mt-4")}
          >
            {savingProfile ? "Saving…" : "Save changes"}
          </button>
          <Link
            to="/places"
            className="mt-2 flex h-11 items-center justify-center gap-1.5 text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
          >
            <MapPin className="size-4" aria-hidden />
            Saved places →
          </Link>
        </section>

        <section className={cardClass}>
          <h2 className="font-display text-xl font-extrabold tracking-[-0.02em]">How we reach you</h2>
          <p className="mt-1 text-sm text-ago-muted">Changes save as soon as you switch them.</p>
          <div className="mt-4 space-y-2">
            {CHANNELS.map(([key, label, hint, icon]) => (
              <ToggleRow
                key={key}
                icon={icon}
                title={label}
                description={hint}
                checked={Boolean(channels[key])}
                onChange={(next) =>
                  void patchSettings({
                    channels: { ...channels, [key]: next },
                  })
                }
              />
            ))}
          </div>
        </section>

        <section className={cardClass}>
          <h2 className="font-display text-xl font-extrabold tracking-[-0.02em]">App</h2>
          <div className="mt-4 space-y-2">
            <ToggleRow
              icon={Gauge}
              title="Data saver"
              description="Fewer and lighter images on slow networks"
              checked={Boolean(settings?.dataSaver)}
              onChange={(next) => void patchSettings({ dataSaver: next })}
            />
            <ToggleRow
              icon={EyeOff}
              title="Hide wellness orders"
              description="Keep them out of your order history"
              checked={Boolean(settings?.hideWellnessOrders)}
              onChange={(next) => void patchSettings({ hideWellnessOrders: next })}
            />
          </div>
          <p className="mt-3 text-sm text-ago-muted">Language stays English until we ship translations.</p>
        </section>

        {isStaff && (
          <section className={cardClass}>
            <h2 className="font-display text-xl font-extrabold tracking-[-0.02em]">Security</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Current password
                <input
                  type="password"
                  autoComplete="current-password"
                  className={fieldClass}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </label>
              <label className={labelClass}>
                New password
                <input
                  type="password"
                  autoComplete="new-password"
                  className={fieldClass}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => void changePassword()}
              className="mt-4 flex h-12 w-full items-center justify-center rounded-xl bg-ago-ink text-[15px] font-bold text-white transition-transform hover:bg-ago-green-deep active:scale-[0.97]"
            >
              Change password
            </button>
          </section>
        )}
      </div>
    </AccountShell>
  );
};

export default SettingsPage;
