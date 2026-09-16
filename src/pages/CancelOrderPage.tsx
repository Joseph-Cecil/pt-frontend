import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { apiFetch } from "@/api/apiFetch";
import { useAuth } from "@/auth/AuthProvider";

type Quote = {
  refundGhs: number;
  itemsRefundGhs: number;
  deliveryRefundGhs: number;
  tipRefundGhs: number;
  vendorAccepted: boolean;
  riderCollected: boolean;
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
  const [reason, setReason] = useState(REASONS[0]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!orderId || !isAuthenticated) return;
    apiFetch(`/api/order/${orderId}/cancellation-quote`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Could not load quote");
        setQuote(await res.json());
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
      if (!res.ok) throw new Error(body?.message || "Cancel failed");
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

  return (
    <div className="mx-auto max-w-xl text-ink">
        <p className="kicker">Cancel</p>
        <h1 className="font-heading text-3xl font-semibold">Before you cancel</h1>
        <p className="mt-2 text-sm text-ink/70">
          The number below is what the server will honour — not a guess on your phone.
        </p>

        {loading || !quote ? (
          <p className="mt-6 text-sm text-ink/60">Loading quote…</p>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="rounded-[4px] border border-divider bg-white p-4 text-sm">
              <div className="flex justify-between">
                <span>Items</span>
                <span className="tabular-nums">₵{quote.itemsRefundGhs.toFixed(2)}</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span>Delivery</span>
                <span className="tabular-nums">₵{quote.deliveryRefundGhs.toFixed(2)}</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span>Tip</span>
                <span className="tabular-nums">₵{quote.tipRefundGhs.toFixed(2)}</span>
              </div>
              <div className="mt-3 flex justify-between font-heading text-lg font-semibold">
                <span>Refund</span>
                <span className="tabular-nums">₵{quote.refundGhs.toFixed(2)}</span>
              </div>
              <p className="mt-2 text-xs text-ink/55">
                {quote.vendorAccepted
                  ? "Shop already accepted — item money stays with them."
                  : "Shop has not accepted yet — full items refund."}
                {quote.riderCollected ? " Rider already collected — delivery not refunded." : ""}
              </p>
            </div>

            <div>
              <p className="text-sm">Reason</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReason(r)}
                    className={`rounded-[4px] border px-3 py-1.5 text-sm ${
                      reason === r ? "border-gold text-gold-deep" : "border-divider"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={() => void confirm()}
              className="flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep disabled:opacity-50"
            >
              {submitting ? "Cancelling…" : "Confirm cancel"}
            </button>
          </div>
        )}
    </div>
  );
};

export default CancelOrderPage;
