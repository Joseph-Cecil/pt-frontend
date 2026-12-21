import { Link } from "react-router-dom";
import { Banknote, Bike, Flame, HeartPulse, MessageCircle, ShieldCheck, Store } from "lucide-react";
import { ServiceShell } from "@/components/service/ServiceUi";
import { outlineButtonClass, redButtonClass } from "@/lib/formStyles";
import { cn } from "@/lib/utils";

const RUNS = [
  { icon: Store, label: "Shop runs" },
  { icon: Bike, label: "Send-a-rider" },
  { icon: Banknote, label: "MoMo" },
  { icon: Flame, label: "Gas" },
  { icon: HeartPulse, label: "Wellness" },
];

/** Screen 27 — public CTA into rider onboarding. */
const RideWithUsPage = () => (
  <ServiceShell
    kicker="Riders"
    title="Ride"
    highlight="with us."
    intro="Earn on every kind of run in North Accra."
    image="/home/rider.webp"
    icon={Bike}
  >
    <section className="mt-5 rounded-[22px] border border-ago-line p-5 lg:p-6">
      <h2 className="font-display text-xl font-extrabold tracking-[-0.02em]">What you go carry</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {RUNS.map(({ icon: Icon, label }) => (
          <li
            key={label}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ago-green-tint px-3.5 text-sm font-bold text-ago-green-deep"
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </li>
        ))}
      </ul>
      <p className="mt-4 flex items-start gap-2.5 rounded-2xl bg-ago-sun p-4 text-[15px]">
        <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
        <span>
          <strong>First-week guarantee</strong> applies once you are active.
        </span>
      </p>
    </section>

    <div className="mt-5 space-y-2">
      <Link to="/rider-onboarding" className={cn(redButtonClass, "no-underline hover:text-white")}>
        Start documents
      </Link>
      <a
        href="https://wa.me/233543737012?text=I%20want%20to%20ride%20with%20AGO%20Deliver"
        className={cn(outlineButtonClass, "gap-2 no-underline hover:text-ago-ink")}
      >
        <MessageCircle className="size-4" aria-hidden />
        Or WhatsApp to apply
      </a>
    </div>
    <p className="mt-4 text-center text-sm text-ago-muted">
      Staff riders sign in with email first, then open documents. Admin approves before you go live.
    </p>
  </ServiceShell>
);

export default RideWithUsPage;
