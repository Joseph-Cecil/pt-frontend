import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { AlertCircle, ArrowLeft, Bike, Store } from "lucide-react";
import { apiFetch } from "@/api/apiFetch";
import { useAuth } from "@/auth/AuthProvider";
import { cn } from "@/lib/utils";
import { NARROW_COLUMN, NARROW_GRID, PAGE_FRAME, STICKY_ASIDE } from "@/components/layout/PageContainer";

type Quote = {
  refundGhs: number;
  itemsRefundGhs: number;
  deliveryRefundGhs: number;
  tipRefundGhs: number;
  vendorAccepted: boolean;
  riderCollected: boolean;
  awaitingPriceConfirmation?: boolean;
};

const REASONS = [
  "Changed my mind",
  "Wrong address",
  "Too long",
  "Ordered by mistake",
  "Other",
];

const CancelOrderPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);
  const [reason, setReason] = useState(REASONS[0]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!orderId || !isAuthenticated) return;
    apiFetch(`/api/order/${orderId}/cancellation-quote`)
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (!res.ok) {
          if (res.status === 400 && body?.cancellable === false) {
            setLockedMessage(body.message || "This order can no longer be cancelled here.");
            return;
          }
          throw new Error(body?.message || "Could not load quote");
        }
        setQuote(body);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [orderId, isAuthenticated]);

  const confirm = async () => {
    if (!orderId) return;
    setSubmitting(true);
    try {
      const res = await apiFetch(`/api/order/${orderId}/cancel`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        // The shop may have accepted between loading the quote and confirming.
        if (body?.cancellable === false) {
          setLockedMessage(body.message || "This order can no longer be cancelled here.");
          setQuote(null);
          return;
        }
        throw new Error(body?.message || "Cancel failed");
      }
      toast.success(`Cancelled · refund ₵${Number(body?.quote?.refundGhs ?? quote?.refundGhs).toFixed(2)}`);
      navigate("/order-status");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cancel failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  const orderLink = orderId ? `/order-status/${orderId}` : "/order-status";

  return (
    <div className="w-full flex-1 bg-white font-friendly text-ago-ink">
      <div className={cn(PAGE_FRAME, "pb-12 pt-3")}>
        <Link
          to={orderLink}
          className="mb-3 inline-flex h-11 items-center gap-1.5 text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to order
        </Link>

        <div className={NARROW_GRID}>
        <div className={cn("lg:pt-6", STICKY_ASIDE)}>
          <h1 className="font-display text-[34px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            {lockedMessage ? "This order can't be cancelled" : "Before you cancel"}
          </h1>
          <p className="mt-2 max-w-md text-pretty text-[15px] text-ago-muted lg:text-lg">
            {lockedMessage
              ? "The shop is already on it. Here's how to get help instead."
              : "The refund below is what the server will honour — not a guess on your phone."}
          </p>
        </div>

        <div className={NARROW_COLUMN}>

        {loading ? (
          <div className="mt-6 space-y-4 motion-safe:animate-pulse" aria-busy="true">
            <p className="sr-only">Loading quote…</p>
            <div className="h-48 rounded-[22px] bg-ago-sand" aria-hidden />
            <div className="h-24 rounded-[22px] bg-ago-sand" aria-hidden />
          </div>
        ) : lockedMessage ? (
          <div className="mt-6 rounded-[22px] bg-ago-sand px-5 py-10 text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-ago-sun">
              <Store className="size-6" aria-hidden />
            </div>
            <h2 className="font-display text-2xl font-extrabold tracking-[-0.02em]">
              Shop don accept this order
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-pretty text-[15px] text-ago-muted">
              {lockedMessage}
            </p>
            <div className="mt-5 flex flex-col items-center gap-1">
              <Link
                to={`/help?orderId=${orderId ?? ""}`}
                className="inline-flex h-12 items-center rounded-xl bg-ago-red px-6 text-[15px] font-bold text-white no-underline transition-transform hover:bg-ago-red-deep hover:text-white active:scale-[0.97]"
              >
                Get help with this order
              </Link>
              <Link
                to={orderLink}
                className="inline-flex h-11 items-center text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
              >
                Back to your order
              </Link>
            </div>
          </div>
        ) : !quote ? (
          <div className="mt-6 rounded-[22px] bg-ago-sand px-5 py-10 text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-ago-sun">
              <AlertCircle className="size-6" aria-hidden />
            </div>
            <h2 className="font-display text-2xl font-extrabold tracking-[-0.02em]">
              We couldn’t load your refund
            </h2>
            <p className="mt-2 text-[15px] text-ago-muted">
              Check your connection and try again, or ask us for help.
            </p>
            <Link
              to={`/help?orderId=${orderId ?? ""}`}
              className="mt-5 inline-flex h-11 items-center text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
            >
              Get help with this order
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {/* Refund */}
            <section className="rounded-[22px] bg-ago-sand p-5 lg:p-6">
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-ago-muted">
                You get back
              </p>
              <p className="mt-1 font-display text-5xl font-extrabold tabular-nums tracking-[-0.02em]">
                ₵{quote.refundGhs.toFixed(2)}
              </p>
              <dl className="mt-4 space-y-2 border-t border-ago-ink/10 pt-4 text-[15px]">
                <div className="flex justify-between tabular-nums">
                  <dt>Items</dt>
                  <dd>₵{quote.itemsRefundGhs.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between tabular-nums">
                  <dt>Delivery</dt>
                  <dd>₵{quote.deliveryRefundGhs.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between tabular-nums">
                  <dt>Dash</dt>
                  <dd>₵{quote.tipRefundGhs.toFixed(2)}</dd>
                </div>
              </dl>
            </section>

            {/* Why */}
            <ul className="space-y-2">
              <li className="flex items-start gap-3 rounded-2xl bg-ago-sun-tint px-4 py-3 text-[15px]">
                <Store className="mt-0.5 size-5 shrink-0 text-ago-sun-deep" aria-hidden />
                {quote.awaitingPriceConfirmation
                  ? "Shop hasn't confirmed the price of your custom item yet — you can still cancel for a full refund."
                  : quote.vendorAccepted
                    ? "Shop already accepted — item money stays with them."
                    : "Shop has not accepted yet — full items refund."}
              </li>
              {quote.riderCollected && (
                <li className="flex items-start gap-3 rounded-2xl bg-ago-sun-tint px-4 py-3 text-[15px]">
                  <Bike className="mt-0.5 size-5 shrink-0 text-ago-sun-deep" aria-hidden />
                  Rider already collected — delivery not refunded.
                </li>
              )}
            </ul>

            {/* Reason */}
            <section className="rounded-[22px] border border-ago-line p-5 lg:p-6">
              <h2 id="cancel-reason" className="font-display text-xl font-extrabold tracking-[-0.02em]">
                Why are you cancelling?
              </h2>
              <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-labelledby="cancel-reason">
                {REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    role="radio"
                    aria-checked={reason === r}
                    onClick={() => setReason(r)}
                    className={cn(
                      "h-11 rounded-full px-4 text-[15px] transition-colors",
                      reason === r
                        ? "bg-ago-green font-bold text-white"
                        : "bg-ago-sand font-medium text-ago-ink hover:bg-ago-green-tint"
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </section>

            <div className="flex flex-col items-center gap-2 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void confirm()}
                className="flex h-12 w-full items-center justify-center rounded-xl bg-ago-red text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.97] disabled:opacity-50"
              >
                {submitting ? "Cancelling…" : "Confirm cancel"}
              </button>
              <Link
                to={orderLink}
                className="flex h-11 items-center px-3 text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
              >
                Keep my order
              </Link>
            </div>
          </div>
        )}
        </div>
        </div>
      </div>
    </div>
  );
};

export default CancelOrderPage;
