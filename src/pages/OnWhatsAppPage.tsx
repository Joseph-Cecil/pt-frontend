import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";

const BUSINESS_WA = "https://wa.me/233543737012";

/**
 * Screen 12 — On WhatsApp: explain the channel (order by message, 1/2, vendor A/R).
 * Live thread lives in WhatsApp; this page is the in-app explainer + deep link.
 */
const OnWhatsAppPage = () => {
  const starter =
    "Ago 👋 I want … (shop or list). Deliver to …";

  return (
    <div className="mx-auto max-w-xl text-ink">
        <p className="kicker">Channel</p>
        <h1 className="font-heading text-3xl font-semibold">On WhatsApp</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">
          Same Ago voice in the app everybody already get open. Order by message, get every
          status there, shops accept from the chat.
        </p>

        <div className="mt-8 space-y-3">
          <div className="rounded-[4px] border border-divider bg-white px-3.5 py-3 text-sm leading-relaxed">
            <p className="font-heading text-base font-semibold text-gold-deep">You send a list</p>
            <p className="mt-1 text-ink/70">
              Free text — food shop, market list, anything. We create a request and a handler
              quotes you.
            </p>
          </div>
          <div className="rounded-[4px] border border-divider bg-white px-3.5 py-3 text-sm leading-relaxed">
            <p className="font-heading text-base font-semibold text-gold-deep">
              Reply <span className="tabular-nums">1</span> or{" "}
              <span className="tabular-nums">2</span>
            </p>
            <p className="mt-1 text-ink/70">
              When the quote lands: <strong>1</strong> confirm, <strong>2</strong> change am.
            </p>
          </div>
          <div className="rounded-[4px] border border-divider bg-white px-3.5 py-3 text-sm leading-relaxed">
            <p className="font-heading text-base font-semibold text-gold-deep">Shops reply A / R</p>
            <p className="mt-1 text-ink/70">
              Vendors get <em>Reply A to accept, R to reject</em> plus the order code — only
              their linked WhatsApp can move that order.
            </p>
          </div>
        </div>

        <a
          href={`${BUSINESS_WA}?text=${encodeURIComponent(starter)}`}
          className="mt-8 flex h-11 items-center justify-center gap-2 rounded-[4px] border border-gold font-heading font-semibold text-gold-deep no-underline"
        >
          <MessageCircle className="size-4" aria-hidden />
          Open Ago on WhatsApp
        </a>

        <p className="mt-4 text-center text-xs text-ink/55">
          Status templates queue until Meta approves them. Wellness updates never show item
          names on the lock screen.
        </p>

        <div className="mt-8 space-y-2 text-sm">
          <Link to="/" className="block text-gold-deep">
            Back home
          </Link>
          <Link to="/help" className="block text-gold-deep">
            Human help
          </Link>
        </div>
    </div>
  );
};

export default OnWhatsAppPage;
