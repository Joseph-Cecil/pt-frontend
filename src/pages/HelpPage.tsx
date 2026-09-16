import { Link, useSearchParams } from "react-router-dom";

const SUPPORT_WA = "https://wa.me/233543737012";

const HelpPage = () => {
  const [params] = useSearchParams();
  const orderId = params.get("orderId") || params.get("order");
  const text = orderId
    ? `Ago help — order ${orderId}`
    : "Ago help — I need assistance";

  return (
    <div className="mx-auto max-w-xl text-ink">
        <p className="kicker">Help</p>
        <h1 className="font-heading text-3xl font-semibold">Talk to a human</h1>
        <p className="mt-2 text-sm text-ink/70">
          WhatsApp is fastest. If you have an order open, we attach the code so we no go ask twice.
        </p>
        {orderId && (
          <p className="mt-4 rounded-[4px] border border-divider bg-white px-3 py-2 font-mono text-sm">
            Order {orderId}
          </p>
        )}
        <a
          href={`${SUPPORT_WA}?text=${encodeURIComponent(text)}`}
          className="mt-6 flex h-11 items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep no-underline"
        >
          WhatsApp 0543737012
        </a>
        <div className="mt-8 space-y-2 text-sm">
          <Link to="/order-status" className="block text-gold-deep">
            Track my orders
          </Link>
          <Link to="/terms" className="block text-gold-deep">
            Terms, in plain words
          </Link>
          <Link to="/privacy" className="block text-gold-deep">
            Privacy
          </Link>
        </div>
    </div>
  );
};

export default HelpPage;
