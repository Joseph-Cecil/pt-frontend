import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useRateOrder } from "@/api/OrderApi";
import { useAuth } from "@/auth/AuthProvider";

const StarRow = ({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
}) => (
  <div>
    <p className="text-sm">{label}</p>
    <div className="mt-2 flex gap-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`${n} star`}
          onClick={() => onChange(n)}
          className={`size-10 rounded-[4px] border font-heading ${
            value >= n ? "border-gold text-gold-deep" : "border-divider text-ink/40"
          }`}
        >
          {n}
        </button>
      ))}
    </div>
  </div>
);

const RateOrderPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { rateOrder, isLoading } = useRateOrder();
  const [score, setScore] = useState(5);
  const [riderScore, setRiderScore] = useState(5);
  const [comment, setComment] = useState("");

  if (!isAuthenticated) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId) return;
    try {
      await rateOrder({
        orderId,
        rating: { score, comment, riderScore } as any,
      });
      toast.success("Thank you");
      navigate(`/order-status/${orderId}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save rating");
    }
  };

  return (
    <div className="mx-auto max-w-xl text-ink">
        <p className="kicker">Rate</p>
        <h1 className="font-heading text-3xl font-semibold">How was it?</h1>
        <p className="mt-1 text-sm text-ink/70">
          Tip was already collected at checkout — this is just stars.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-6">
          <StarRow label="Shop" value={score} onChange={setScore} />
          <StarRow label="Rider" value={riderScore} onChange={setRiderScore} />
          <label className="block text-sm">
            Note (optional)
            <textarea
              className="mt-1 w-full rounded-[4px] border border-divider bg-white px-3 py-2"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </label>
          <button
            type="submit"
            disabled={isLoading}
            className="flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep"
          >
            {isLoading ? "Saving…" : "Submit"}
          </button>
        </form>
    </div>
  );
};

export default RateOrderPage;
