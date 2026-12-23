import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, Bike, Star, Store, type LucideIcon } from "lucide-react";
import { useRateOrder } from "@/api/OrderApi";
import { useAuth } from "@/auth/AuthProvider";
import { cn } from "@/lib/utils";
import { NARROW_COLUMN, NARROW_GRID, PAGE_FRAME, STICKY_ASIDE } from "@/components/layout/PageContainer";

const SCORE_WORDS = ["", "Bad", "Not good", "Okay", "Good", "Excellent"];

const StarRow = ({
  value,
  onChange,
  label,
  icon: Icon,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
  icon: LucideIcon;
}) => (
  <section className="rounded-[22px] border border-ago-line p-5">
    <div className="flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-[-0.02em]">
        <span className="flex size-9 items-center justify-center rounded-full bg-ago-green-tint text-ago-green-deep">
          <Icon className="size-4" aria-hidden />
        </span>
        {label}
      </h2>
      <span className="text-sm font-bold text-ago-green-deep" aria-live="polite">
        {SCORE_WORDS[value]}
      </span>
    </div>
    <div className="mt-3 flex gap-1" role="radiogroup" aria-label={`${label} rating`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n === 1 ? "" : "s"}`}
          onClick={() => onChange(n)}
          className="flex size-12 items-center justify-center rounded-full transition-transform hover:bg-ago-sun-tint active:scale-[0.9]"
        >
          <Star
            className={cn(
              "size-8",
              value >= n ? "fill-ago-sun text-ago-sun-deep" : "fill-transparent text-ago-line"
            )}
            strokeWidth={1.75}
            aria-hidden
          />
        </button>
      ))}
    </div>
  </section>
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
      toast.success(
        comment.trim().length >= 3
          ? "Thank you! Your review will appear once approved."
          : "Thank you for rating your order!"
      );
      navigate(`/order-status/${orderId}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save rating");
    }
  };

  return (
    <div className="w-full flex-1 bg-white font-friendly text-ago-ink">
      <div className={cn(PAGE_FRAME, "pb-12 pt-3")}>
        <Link
          to={orderId ? `/order-status/${orderId}` : "/order-status"}
          className="mb-3 inline-flex h-11 items-center gap-1.5 text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to order
        </Link>

        <div className={NARROW_GRID}>
        <section className={cn("rounded-[28px] bg-ago-green p-5 text-white sm:p-8 lg:rounded-[32px] lg:p-10", STICKY_ASIDE)}>
          <span className="inline-block rounded-full bg-ago-sun px-3 py-1 text-xs font-bold text-ago-ink">
            Rate your order
          </span>
          <h1 className="mt-3 font-display text-[40px] font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-5xl">
            How was <span className="text-ago-sun">it?</span>
          </h1>
          <p className="mt-2 text-[15px]">
            Your dash was already collected at checkout — this is just stars.
          </p>
        </section>

        <form onSubmit={submit} className={cn(NARROW_COLUMN, "mt-5 space-y-4 lg:mt-0")}>
          <StarRow label="Shop" icon={Store} value={score} onChange={setScore} />
          <StarRow label="Rider" icon={Bike} value={riderScore} onChange={setRiderScore} />
          <label className="block rounded-[22px] border border-ago-line p-5">
            <span className="font-display text-xl font-extrabold tracking-[-0.02em]">
              Anything to add?
            </span>
            <span className="ml-1.5 text-sm text-ago-muted">Optional</span>
            <textarea
              className="mt-3 w-full rounded-xl border border-ago-line bg-white px-3.5 py-3 text-base outline-none placeholder:text-ago-muted focus:border-ago-green focus:ring-4 focus:ring-ago-green-tint"
              rows={3}
              placeholder="What went well, or what we fit do better"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </label>
          <button
            type="submit"
            disabled={isLoading}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-ago-red text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.97] disabled:opacity-50"
          >
            {isLoading ? "Saving…" : "Send rating"}
          </button>
        </form>
        </div>
      </div>
    </div>
  );
};

export default RateOrderPage;
