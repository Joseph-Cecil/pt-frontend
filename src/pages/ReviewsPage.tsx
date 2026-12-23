import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, BadgeCheck, MessageSquarePlus, Star } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { usePublicReviews, useSubmitReview, type PublicReview } from "@/api/ReviewApi";
import { PAGE_FRAME } from "@/components/layout/PageContainer";
import { cn } from "@/lib/utils";

const SCORE_WORDS = ["", "Bad", "Not good", "Okay", "Good", "Excellent"];

const SERVICE_OPTIONS = [
  "Shop delivery",
  "Send a rider",
  "MoMo to your door",
  "Gas refill",
  "Wellness",
  "Bin collection",
  "General",
];

const formatDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

export const StarDisplay = ({
  score,
  size = "sm",
}: {
  score: number;
  size?: "sm" | "md";
}) => (
  <span className="inline-flex items-center gap-0.5" aria-label={`${score} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Star
        key={n}
        className={cn(
          size === "md" ? "size-5" : "size-4",
          n <= Math.round(score)
            ? "fill-ago-sun text-ago-sun-deep"
            : "fill-transparent text-ago-line"
        )}
        strokeWidth={1.75}
        aria-hidden
      />
    ))}
  </span>
);

export const ReviewCard = ({ review }: { review: PublicReview }) => (
  <article className="flex flex-col justify-between rounded-[22px] border border-ago-line bg-white p-5">
    <div>
      <div className="flex items-center justify-between gap-2">
        <StarDisplay score={review.score} />
        <span className="text-xs text-ago-muted">{formatDate(review.createdAt)}</span>
      </div>
      <p className="mt-3 text-[15px] leading-relaxed text-ago-ink">
        “{review.comment}”
      </p>
    </div>

    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ago-line/70 pt-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-ago-ink">{review.authorName}</p>
        <p className="truncate text-xs text-ago-muted">
          {[review.shopName, review.serviceType, review.areaName]
            .filter(Boolean)
            .join(" · ") || "AgoDeliver customer"}
        </p>
      </div>
      {review.verifiedOrder && (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ago-green-tint px-2.5 py-1 text-[11px] font-bold text-ago-green-deep">
          <BadgeCheck className="size-3.5" aria-hidden />
          Verified order
        </span>
      )}
    </div>
  </article>
);

const ReviewsPage = () => {
  const { user } = useAuth();
  const { data, isLoading } = usePublicReviews(100);
  const submitReview = useSubmitReview();

  const [authorName, setAuthorName] = useState(user?.name || "");
  const [areaName, setAreaName] = useState(user?.areaName || "");
  const [serviceType, setServiceType] = useState("Shop delivery");
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState("");
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    if (user?.name && !authorName) setAuthorName(user.name);
    if (user?.areaName && !areaName) setAreaName(user.areaName);
  }, [user, authorName, areaName]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!authorName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (comment.trim().length < 5) {
      toast.error("Please write at least a short sentence for your review");
      return;
    }
    try {
      const res = await submitReview.mutateAsync({
        authorName: authorName.trim(),
        areaName: areaName.trim() || undefined,
        serviceType,
        score,
        comment: comment.trim(),
      });
      toast.success(res.message || "Review submitted for approval");
      setComment("");
      setScore(5);
      setSubmittedNotice(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit review");
    }
  };

  const reviews = data?.reviews || [];
  const totalCount = data?.totalCount || 0;
  const averageScore = data?.averageScore || 0;

  return (
    <div className="w-full flex-1 bg-white font-friendly text-ago-ink">
      <div className={cn(PAGE_FRAME, "pb-14 pt-3")}>
        <Link
          to="/"
          className="mb-3 inline-flex h-11 items-center gap-1.5 text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to home
        </Link>

        {/* Hero banner */}
        <section className="rounded-[28px] bg-ago-green p-6 text-white sm:p-8 lg:rounded-[32px] lg:p-10">
          <span className="inline-block rounded-full bg-ago-sun px-3 py-1 text-xs font-bold uppercase tracking-[0.06em] text-ago-ink">
            Customer reviews
          </span>
          <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="font-display text-[36px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-5xl">
                What people say about{" "}
                <span className="text-ago-sun">AgoDeliver</span>
              </h1>
              <p className="mt-2.5 max-w-xl text-[15px] text-white/90 sm:text-base">
                Real feedback from neighbours across Accra. Share your experience too — once our
                team approves it, it appears here and on the home page.
              </p>
            </div>
            {totalCount > 0 && (
              <div className="inline-flex shrink-0 items-center gap-3 self-start rounded-2xl bg-white/12 px-4 py-3 backdrop-blur-sm lg:self-end">
                <span className="font-display text-3xl font-extrabold text-ago-sun">
                  {averageScore.toFixed(1)}
                </span>
                <div>
                  <StarDisplay score={averageScore} size="md" />
                  <p className="mt-0.5 text-xs text-white/85">
                    Based on {totalCount} review{totalCount === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          {/* Reviews list */}
          <section aria-label="Approved reviews">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-extrabold tracking-[-0.02em]">
                Approved reviews
              </h2>
              <span className="text-sm font-semibold text-ago-muted">
                {totalCount} total
              </span>
            </div>

            {isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-44 animate-pulse rounded-[22px] border border-ago-line bg-ago-wash"
                  />
                ))}
              </div>
            ) : reviews.length === 0 ? (
              <div className="rounded-[22px] border border-dashed border-ago-line bg-ago-wash/60 p-8 text-center">
                <MessageSquarePlus className="mx-auto size-10 text-ago-green" aria-hidden />
                <h3 className="mt-3 font-display text-xl font-extrabold">
                  No reviews published yet
                </h3>
                <p className="mt-1 text-sm text-ago-muted">
                  Be the first to share how AgoDeliver worked for you using the form.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {reviews.map((review) => (
                  <ReviewCard key={review._id} review={review} />
                ))}
              </div>
            )}
          </section>

          {/* Write a review form */}
          <aside className="rounded-[24px] border border-ago-line bg-white p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl font-extrabold tracking-[-0.02em]">
              Write a review
            </h2>
            <p className="mt-1 text-sm text-ago-muted">
              Tell us how your delivery or service went.
            </p>

            {submittedNotice && (
              <div className="mt-4 rounded-2xl bg-ago-green-tint p-3.5 text-sm font-semibold text-ago-green-deep">
                Thank you! Your review is waiting for admin approval and will appear once approved.
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">Your rating</span>
                  <span className="text-xs font-bold text-ago-green-deep" aria-live="polite">
                    {SCORE_WORDS[score]}
                  </span>
                </div>
                <div className="mt-2 flex gap-1" role="radiogroup" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={score === n}
                      aria-label={`${n} star${n === 1 ? "" : "s"}`}
                      onClick={() => setScore(n)}
                      className="flex size-11 items-center justify-center rounded-full transition-transform hover:bg-ago-sun-tint active:scale-[0.9]"
                    >
                      <Star
                        className={cn(
                          "size-7",
                          score >= n
                            ? "fill-ago-sun text-ago-sun-deep"
                            : "fill-transparent text-ago-line"
                        )}
                        strokeWidth={1.75}
                        aria-hidden
                      />
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="text-sm font-bold">Your name</span>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="e.g. Kwame A."
                  className="mt-1.5 h-11 w-full rounded-xl border border-ago-line bg-white px-3.5 text-base outline-none focus:border-ago-green focus:ring-4 focus:ring-ago-green-tint"
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-bold">Service</span>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-ago-line bg-white px-3 text-sm outline-none focus:border-ago-green focus:ring-4 focus:ring-ago-green-tint"
                  >
                    {SERVICE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm font-bold">
                    Area <span className="font-normal text-ago-muted">(optional)</span>
                  </span>
                  <input
                    type="text"
                    maxLength={80}
                    value={areaName}
                    onChange={(e) => setAreaName(e.target.value)}
                    placeholder="e.g. Madina"
                    className="mt-1.5 h-11 w-full rounded-xl border border-ago-line bg-white px-3.5 text-sm outline-none focus:border-ago-green focus:ring-4 focus:ring-ago-green-tint"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-sm font-bold">Your review</span>
                <textarea
                  required
                  rows={4}
                  maxLength={1000}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What went well, or what we fit do better?"
                  className="mt-1.5 w-full rounded-xl border border-ago-line bg-white px-3.5 py-2.5 text-base outline-none placeholder:text-ago-muted focus:border-ago-green focus:ring-4 focus:ring-ago-green-tint"
                />
              </label>

              <button
                type="submit"
                disabled={submitReview.isLoading}
                className="flex h-12 w-full items-center justify-center rounded-xl bg-ago-red text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.97] disabled:opacity-50"
              >
                {submitReview.isLoading ? "Submitting…" : "Submit review"}
              </button>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default ReviewsPage;
