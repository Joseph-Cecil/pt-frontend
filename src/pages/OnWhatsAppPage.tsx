import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { ServiceShell } from "@/components/service/ServiceUi";
import { redButtonClass } from "@/lib/formStyles";
import { cn } from "@/lib/utils";

const BUSINESS_WA = "https://wa.me/233543737012";

const STEPS = [
  {
    title: "You send a list",
    body: "Free text — food shop, market list, anything. We create a request and a handler quotes you.",
  },
  {
    title: "Reply 1 or 2",
    body: "When the quote lands: 1 confirm, 2 change am.",
  },
  {
    title: "Shops reply A / R",
    body: "Vendors get “Reply A to accept, R to reject” plus the order code — only their linked WhatsApp can move that order.",
  },
];

/**
 * Screen 12 — On WhatsApp: explain the channel (order by message, 1/2, vendor A/R).
 * Live thread lives in WhatsApp; this page is the in-app explainer + deep link.
 */
const OnWhatsAppPage = () => {
  const starter =
    "Ago 👋 I want … (shop or list). Deliver to …";

  return (
    <ServiceShell
      kicker="Order on WhatsApp"
      title="Ago, on"
      highlight="WhatsApp."
      intro="Same Ago voice in the app everybody already get open. Order by message, get every status there, shops accept from the chat."
      image="/home/services/whatsapp.webp"
      icon={MessageCircle}
    >
      {/* Example message */}
      <section className="mt-5 rounded-[22px] bg-ago-sand p-5">
        <p className="text-xs font-bold uppercase tracking-[0.08em] text-ago-muted">Start like this</p>
        <p className="mt-3 max-w-sm rounded-2xl rounded-tr-sm bg-ago-green px-4 py-3 text-[15px] text-white ml-auto">
          {starter}
        </p>
      </section>

      <ol className="mt-4 space-y-3">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex items-start gap-3 rounded-[22px] border border-ago-line p-4">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ago-ink text-sm font-bold text-ago-sun">
              {i + 1}
            </span>
            <span>
              <span className="block font-display text-lg font-extrabold tracking-[-0.02em]">{step.title}</span>
              <span className="mt-0.5 block text-[15px] text-ago-muted">{step.body}</span>
            </span>
          </li>
        ))}
      </ol>

      <a
        href={`${BUSINESS_WA}?text=${encodeURIComponent(starter)}`}
        className={cn(redButtonClass, "mt-5 gap-2 no-underline hover:text-white")}
      >
        <MessageCircle className="size-5" aria-hidden />
        Open Ago on WhatsApp
      </a>

      <p className="mt-3 text-center text-sm text-ago-muted">
        Status templates queue until Meta approves them. Wellness updates never show item
        names on the lock screen.
      </p>

      <div className="mt-4 flex flex-wrap justify-center gap-x-6">
        <Link to="/" className="flex h-11 items-center text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep">
          Back home
        </Link>
        <Link to="/help" className="flex h-11 items-center text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep">
          Human help
        </Link>
      </div>
    </ServiceShell>
  );
};

export default OnWhatsAppPage;
