import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, Bike, ImageIcon, ShieldCheck } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { useRiderMe, useSaveOnboarding } from "@/api/DeliveryApi";
import FallbackImage from "@/components/FallbackImage";
import { ServiceShell, Step } from "@/components/service/ServiceUi";
import StatusPill from "@/components/StatusPill";
import { fieldClass, labelClass, redButtonClass } from "@/lib/formStyles";
import { cn } from "@/lib/utils";

const DocPreview = ({ url, alt }: { url: string; alt: string }) =>
  url ? (
    <div className="mt-2 h-32 overflow-hidden rounded-2xl">
      <FallbackImage
        srcs={[url]}
        alt={alt}
        className="size-full object-cover"
        fallback={
          <div className="flex size-full items-center justify-center gap-2 bg-ago-sand text-sm text-ago-muted">
            <ImageIcon className="size-5" aria-hidden />
            Can’t load this link
          </div>
        }
      />
    </div>
  ) : null;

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
    <ServiceShell
      kicker="Rider"
      title="Ride with"
      highlight="Ago."
      intro="Ghana Card, licence, photo with your bike, and a guarantor. Admin approves — you cannot self-activate."
      image="/home/rider.webp"
      icon={Bike}
    >
      <Link
        to="/delivery-dashboard"
        className="mt-3 inline-flex h-11 items-center gap-1.5 text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Rider home
      </Link>

      <div className="mt-2 grid grid-cols-2 gap-3">
        <div className="rounded-[22px] border border-ago-line p-4">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-ago-muted">Status</p>
          <StatusPill status={me?.onboardingStatus || "not_started"} className="mt-2 text-sm" />
        </div>
        <div className="rounded-[22px] border border-ago-line p-4">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-ago-muted">Week top-up</p>
          <p className="mt-1 font-display text-2xl font-extrabold tabular-nums">
            ₵{(me?.firstWeekGuarantee?.topUpGhs ?? 0).toFixed(2)}
          </p>
        </div>
      </div>

      <p className="mt-4 flex items-start gap-2.5 rounded-2xl bg-ago-sun p-4 text-[15px]">
        <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
        First-week guarantee: we track hours and top up if earnings fall short.
      </p>

      <div className="mt-4 space-y-4">
        <Step n={1} title="Your zone">
          <label className={labelClass}>
            Zone
            <input
              className={fieldClass}
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              placeholder="Madina / Adenta"
            />
          </label>
        </Step>

        <Step n={2} title="Documents" hint="Paste a link to each photo.">
          <div className="space-y-4">
            <label className={labelClass}>
              Ghana Card photo URL
              <input
                className={fieldClass}
                value={ghanaCard}
                onChange={(e) => setGhanaCard(e.target.value)}
                placeholder="https://…"
                inputMode="url"
              />
              <DocPreview url={ghanaCard} alt="Ghana Card" />
            </label>
            <label className={labelClass}>
              Licence photo URL
              <input
                className={fieldClass}
                value={licence}
                onChange={(e) => setLicence(e.target.value)}
                placeholder="https://…"
                inputMode="url"
              />
              <DocPreview url={licence} alt="Licence" />
            </label>
            <label className={labelClass}>
              Photo with bike URL
              <input
                className={fieldClass}
                value={bike}
                onChange={(e) => setBike(e.target.value)}
                placeholder="https://…"
                inputMode="url"
              />
              <DocPreview url={bike} alt="Photo with bike" />
            </label>
          </div>
        </Step>

        <Step n={3} title="Guarantor">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Name
              <input className={fieldClass} value={gName} onChange={(e) => setGName(e.target.value)} />
            </label>
            <label className={labelClass}>
              Phone
              <input
                className={fieldClass}
                value={gPhone}
                inputMode="tel"
                onChange={(e) => setGPhone(e.target.value)}
              />
            </label>
            <label className={cn(labelClass, "sm:col-span-2")}>
              Relationship
              <input
                className={fieldClass}
                value={gRel}
                onChange={(e) => setGRel(e.target.value)}
                placeholder="Brother, aunty, former boss…"
              />
            </label>
          </div>
        </Step>

        <button type="button" disabled={isLoading} onClick={() => void submit()} className={redButtonClass}>
          {isLoading ? "Saving…" : "Submit for review"}
        </button>
      </div>
    </ServiceShell>
  );
};

export default RiderOnboardingPage;
