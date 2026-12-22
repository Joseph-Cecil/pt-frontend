import { Link } from "react-router-dom";
import { Database, Receipt } from "lucide-react";
import AccountShell from "@/components/account/AccountShell";

const PrivacyPage = () => (
  <AccountShell title="Privacy, briefly" backTo="/help" backLabel="Help" aside="contents">
    <div className="mt-6 space-y-3">
      <section className="flex items-start gap-3 rounded-[22px] border border-ago-line p-5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ago-green-tint text-ago-green-deep">
          <Database className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-[-0.02em]">What we keep</h2>
          <p className="mt-1 text-pretty text-[15px] leading-relaxed text-ago-muted">
            We store your name, WhatsApp number, delivery places, and order history so we can fulfil
            requests and show you your jobs. Marketing WhatsApp offers stay off until you opt in under
            Settings. Wellness contents stay behind an audited staff break-glass.
          </p>
        </div>
      </section>
      <section className="flex items-start gap-3 rounded-[22px] border border-ago-line p-5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ago-green-tint text-ago-green-deep">
          <Receipt className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-[-0.02em]">Payments</h2>
          <p className="mt-1 text-pretty text-[15px] leading-relaxed text-ago-muted">
            Payment references and MoMo agent float are kept for payouts and fraud checks. You can ask
            us to correct your details via WhatsApp{" "}
            <a href="https://wa.me/233543737012" className="font-bold text-ago-green no-underline hover:text-ago-green-deep">
              0543 737 012
            </a>
            .
          </p>
        </div>
      </section>
    </div>
    <Link
      to="/terms"
      className="mt-4 inline-flex h-11 items-center text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
    >
      Read the terms →
    </Link>
  </AccountShell>
);

export default PrivacyPage;
