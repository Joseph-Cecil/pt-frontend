import { useState } from "react";
import { toast } from "sonner";
import { BadgeCheck, Check, Sparkles, Star, Trash2, X } from "lucide-react";
import {
  useAdminReviews,
  useDeleteReview,
  useModerateReview,
  type ReviewStatus,
} from "@/api/ReviewApi";
import { EmptyState, StaffSkeleton, StatusBadge } from "@/components/staff/StaffUi";
import { staffBtn, staffHeading } from "@/components/staff/staffStyles";
import { cn } from "@/lib/utils";

const FILTERS: { id: "pending" | "approved" | "rejected" | "all"; label: string }[] = [
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
  { id: "all", label: "All" },
];

const ReviewsTab = () => {
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const { data, isLoading } = useAdminReviews(filter);
  const moderate = useModerateReview();
  const remove = useDeleteReview();

  const reviews = data?.reviews || [];
  const counts = data?.counts || { pending: 0, approved: 0, rejected: 0, all: 0 };

  const handleStatus = async (reviewId: string, status: ReviewStatus) => {
    try {
      await moderate.mutateAsync({ reviewId, status });
      toast.success(
        status === "approved"
          ? "Review approved — now visible on home & reviews page"
          : status === "rejected"
            ? "Review rejected"
            : "Moved back to pending"
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update review");
    }
  };

  const handleFeature = async (reviewId: string, featured: boolean) => {
    try {
      await moderate.mutateAsync({ reviewId, featured });
      toast.success(featured ? "Pinned to top of home page" : "Unpinned");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update review");
    }
  };

  const handleDelete = async (reviewId: string) => {
    try {
      await remove.mutateAsync(reviewId);
      toast.success("Review deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete review");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className={staffHeading}>Customer Reviews</h2>
          <p className="text-sm text-ago-muted">
            Approved reviews automatically appear on the home page and /reviews.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors",
                filter === f.id
                  ? "bg-ago-ink text-white"
                  : "border border-ago-line bg-white text-ago-ink hover:bg-ago-wash"
              )}
            >
              {f.label} ({counts[f.id]})
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <StaffSkeleton rows={4} />
      ) : reviews.length === 0 ? (
        <EmptyState>
          No {filter === "all" ? "" : `${filter} `}reviews yet. Customer order reviews and /reviews
          submissions will show up here for approval.
        </EmptyState>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <div
              key={review._id}
              className="rounded-2xl border border-ago-line bg-white p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={cn(
                            "size-4",
                            n <= review.score
                              ? "fill-ago-sun text-ago-sun-deep"
                              : "fill-transparent text-ago-line"
                          )}
                          aria-hidden
                        />
                      ))}
                    </span>
                    <StatusBadge
                      tone={
                        review.status === "approved"
                          ? "on"
                          : review.status === "rejected"
                            ? "off"
                            : "warn"
                      }
                    >
                      {review.status}
                    </StatusBadge>
                    {review.verifiedOrder && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-ago-green-tint px-2 py-0.5 text-[11px] font-bold text-ago-green-deep">
                        <BadgeCheck className="size-3" aria-hidden />
                        Verified order
                      </span>
                    )}
                    {review.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-ago-sun-tint px-2 py-0.5 text-[11px] font-bold text-ago-ink">
                        <Sparkles className="size-3" aria-hidden />
                        Featured
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-[15px] leading-relaxed text-ago-ink">
                    “{review.comment}”
                  </p>

                  <p className="mt-2 text-xs text-ago-muted">
                    <span className="font-bold text-ago-ink">{review.authorName}</span>
                    {review.shopName ? ` · ${review.shopName}` : ""}
                    {review.serviceType ? ` · ${review.serviceType}` : ""}
                    {review.areaName ? ` · ${review.areaName}` : ""}
                    {typeof review.riderScore === "number"
                      ? ` · Rider: ${review.riderScore}/5`
                      : ""}
                    {review.createdAt
                      ? ` · ${new Date(review.createdAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}`
                      : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {review.status !== "approved" && (
                    <button
                      type="button"
                      disabled={moderate.isLoading}
                      onClick={() => handleStatus(review._id, "approved")}
                      className={cn(staffBtn.primary, "min-h-10 px-3.5 text-xs")}
                    >
                      <Check className="size-4" aria-hidden />
                      Approve
                    </button>
                  )}
                  {review.status === "approved" && (
                    <button
                      type="button"
                      disabled={moderate.isLoading}
                      onClick={() => handleFeature(review._id, !review.featured)}
                      className={cn(staffBtn.outline, "min-h-10 px-3.5 text-xs")}
                    >
                      <Sparkles className="size-4" aria-hidden />
                      {review.featured ? "Unpin" : "Pin first"}
                    </button>
                  )}
                  {review.status !== "rejected" && (
                    <button
                      type="button"
                      disabled={moderate.isLoading}
                      onClick={() => handleStatus(review._id, "rejected")}
                      className={cn(staffBtn.outline, "min-h-10 px-3.5 text-xs")}
                    >
                      <X className="size-4" aria-hidden />
                      Reject
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={remove.isLoading}
                    onClick={() => handleDelete(review._id)}
                    aria-label="Delete review"
                    className={cn(staffBtn.danger, "min-h-10 px-2.5")}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewsTab;
