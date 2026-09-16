import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/auth/AuthProvider";
import { useRiderMe, useSaveOnboarding } from "@/api/DeliveryApi";
import StaffShell from "@/components/staff/StaffShell";
import PlateImage from "@/components/ui/PlateImage";

/** Screen 49 — rider documents. Admin still approves; rider cannot self-activate. */
const RiderOnboardingPage = () => {
  const { user, isAuthenticated } = useAuth();
  const { data: me } = useRiderMe();
  const { mutateAsync: save, isLoading } = useSaveOnboarding();

  const [zone, setZone] = useState(me?.zone || "");
  const [ghanaCard, setGhanaCard] = useState(me?.documents?.ghanaCard?.url || "");
  const [licence, setLicence] = useState(me?.documents?.licence?.url || "");
  const [bike, setBike] = useState(me?.documents?.photoWithBike?.url || "");
  const [gName, setGName] = useState(me?.guarantor?.name || "");
  const [gPhone, setGPhone] = useState(me?.guarantor?.phone || "");
  const [gRel, setGRel] = useState(me?.guarantor?.relationship || "");

  if (!isAuthenticated) return <Navigate to="/staff/login" replace />;
  if (user?.role && user.role !== "delivery" && user.role !== "superadmin") {
    return <Navigate to="/" replace />;
  }

  const submit = async () => {
    try {
      await save({
        zone: zone.trim(),
        onboardingStatus: "documents_pending",
        documents: {
          ghanaCard: { url: ghanaCard.trim() },
          licence: { url: licence.trim() },
          photoWithBike: { url: bike.trim() },
        },
        guarantor: {
          name: gName.trim(),
          phone: gPhone.trim(),
          relationship: gRel.trim(),
        },
      });
      toast.success("Documents saved — waiting for approval");
    } catch {
      toast.error("Could not save");
    }
  };

  return (
    <StaffShell
      role="Rider"
      title="Ride with Ago"
      subtitle="Ghana Card, licence, photo with your bike, and a guarantor. Admin approves — you cannot self-activate."
      maxWidthClassName="max-w-lg"
      actions={
        <Link
          to="/delivery-dashboard"
          className="border border-gold px-3 py-2 text-sm font-heading text-gold no-underline"
        >
          ← Home
        </Link>
      }
      stats={[
        {
          label: "Status",
          value: (me?.onboardingStatus || "not started").replace(/_/g, " "),
        },
        {
          label: "Week top-up",
          value: `₵${(me?.firstWeekGuarantee?.topUpGhs ?? 0).toFixed(2)}`,
        },
      ]}
    >
      <PlateImage kind="rider" alt="Rider with bike" className="mb-6 h-40 w-full" />

      <p className="rounded-[4px] border border-divider bg-white px-3 py-2 text-sm text-pretty">
        First-week guarantee: we track hours and top up if earnings fall short.
      </p>

      <div className="mt-6 space-y-3">
        <label className="block text-sm">
          Zone
          <input
            className="mt-1 w-full rounded-[4px] border border-divider bg-white px-3 py-2"
            value={zone}
            onChange={(e) => setZone(e.target.value)}
            placeholder="Madina / Adenta"
          />
        </label>
        <label className="block text-sm">
          Ghana Card photo URL
          <input
            className="mt-1 w-full rounded-[4px] border border-divider bg-white px-3 py-2"
            value={ghanaCard}
            onChange={(e) => setGhanaCard(e.target.value)}
            placeholder="https://…"
          />
        </label>
        {ghanaCard ? (
          <PlateImage src={ghanaCard} alt="Ghana Card" kind="parcel" className="h-28 w-full" />
        ) : null}
        <label className="block text-sm">
          Licence photo URL
          <input
            className="mt-1 w-full rounded-[4px] border border-divider bg-white px-3 py-2"
            value={licence}
            onChange={(e) => setLicence(e.target.value)}
          />
        </label>
        <label className="block text-sm">
          Photo with bike URL
          <input
            className="mt-1 w-full rounded-[4px] border border-divider bg-white px-3 py-2"
            value={bike}
            onChange={(e) => setBike(e.target.value)}
          />
        </label>
        {bike ? <PlateImage src={bike} alt="Photo with bike" kind="rider" className="h-36 w-full" /> : null}
        <p className="pt-2 font-heading font-semibold">Guarantor</p>
        <input
          className="w-full rounded-[4px] border border-divider bg-white px-3 py-2 text-sm"
          placeholder="Name"
          value={gName}
          onChange={(e) => setGName(e.target.value)}
        />
        <input
          className="w-full rounded-[4px] border border-divider bg-white px-3 py-2 text-sm"
          placeholder="Phone"
          value={gPhone}
          onChange={(e) => setGPhone(e.target.value)}
        />
        <input
          className="w-full rounded-[4px] border border-divider bg-white px-3 py-2 text-sm"
          placeholder="Relationship"
          value={gRel}
          onChange={(e) => setGRel(e.target.value)}
        />
      </div>

      <button
        type="button"
        disabled={isLoading}
        onClick={() => void submit()}
        className="mt-8 h-11 w-full border border-gold font-heading font-semibold text-gold-deep disabled:opacity-40"
      >
        {isLoading ? "Saving…" : "Submit for review"}
      </button>
    </StaffShell>
  );
};

export default RiderOnboardingPage;
