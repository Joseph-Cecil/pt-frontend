import { Link } from "react-router-dom";

/** Screen 27 — public CTA into rider onboarding. */
const RideWithUsPage = () => (
  <div className="mx-auto max-w-xl text-ink">
      <p className="kicker">Riders</p>
      <h1 className="font-heading text-3xl font-semibold text-balance">Ride with us</h1>
      <p className="mt-2 text-pretty text-sm text-ink/70">
        Earn on shop runs, send-a-rider, MoMo, gas and wellness in North Accra. First-week guarantee
        applies once you are active.
      </p>
      <Link
        to="/rider-onboarding"
        className="mt-6 flex h-11 items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep no-underline"
      >
        Start documents
      </Link>
      <a
        href="https://wa.me/233543737012?text=I%20want%20to%20ride%20with%20AGO%20Deliver"
        className="mt-3 flex h-11 items-center justify-center rounded-[4px] border border-divider font-heading text-ink no-underline"
      >
        Or WhatsApp to apply
      </a>
      <p className="mt-4 text-xs text-ink/55">
        Staff riders sign in with email first, then open documents. Admin approves before you go live.
      </p>
  </div>
);

export default RideWithUsPage;
