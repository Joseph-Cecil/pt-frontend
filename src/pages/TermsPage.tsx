import { Link } from "react-router-dom";
import { Banknote, HeartPulse, ShieldCheck, Store, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import AccountShell from "@/components/account/AccountShell";

const SECTIONS: { icon: LucideIcon; title: string; body: ReactNode }[] = [
  {
    icon: Store,
    title: "What we do",
    body: "AGO Deliver connects you to neighbourhood shops, riders, and services (MoMo, gas, wellness) in North Accra. We are not the shop — the shop prepares your items; the rider brings them.",
  },
  {
    icon: Banknote,
    title: "Money",
    body: "Prices and fees you see before you confirm are estimates until the server quotes the final total. Tips go 100% to the rider. Refunds follow the cancellation maths we show you before you cancel.",
  },
  {
    icon: ShieldCheck,
    title: "Your data",
    body: (
      <>
        We keep the address and WhatsApp number we need to deliver. We do not sell your list. See{" "}
        <Link to="/privacy" className="font-bold text-ago-green no-underline hover:text-ago-green-deep">
          Privacy
        </Link>
        .
      </>
    ),
  },
  {
    icon: HeartPulse,
    title: "Wellness",
    body: "Wellness orders arrive in a sealed plain bag. Riders do not see the item list. You can hide them from your own history in Settings.",
  },
];

const TermsPage = () => (
  <AccountShell title="Terms, in plain words" backTo="/help" backLabel="Help" aside="contents">
    <div className="mt-6 space-y-3">
      {SECTIONS.map(({ icon: Icon, title, body }) => (
        <section key={title} className="flex items-start gap-3 rounded-[22px] border border-ago-line p-5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ago-green-tint text-ago-green-deep">
            <Icon className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-xl font-extrabold tracking-[-0.02em]">{title}</h2>
            <p className="mt-1 text-pretty text-[15px] leading-relaxed text-ago-muted">{body}</p>
          </div>
        </section>
      ))}
    </div>

    <p className="mt-6 rounded-2xl bg-ago-sand px-4 py-3 text-[15px]">
      Questions? WhatsApp{" "}
      <a href="https://wa.me/233543737012" className="font-bold text-ago-green no-underline hover:text-ago-green-deep">
        0543 737 012
      </a>
      .
    </p>
  </AccountShell>
);

export default TermsPage;
