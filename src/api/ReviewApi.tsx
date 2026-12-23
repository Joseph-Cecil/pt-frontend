import { useMutation, useQuery, useQueryClient } from "react-query";
import apiClient from "@/lib/apiClient";
import { useAuth } from "@/auth/AuthProvider";

export type ReviewStatus = "pending" | "approved" | "rejected";

export type PublicReview = {
  _id: string;
  authorName: string;
  shopName?: string;
  areaName?: string;
  serviceType?: string;
  score: number;
  riderScore?: number;
  comment: string;
  verifiedOrder: boolean;
  featured?: boolean;
  createdAt: string;
};

export type AdminReview = PublicReview & {
  status: ReviewStatus;
  order?: string | null;
  reviewedAt?: string | null;
};

export type PublicReviewsResponse = {
  reviews: PublicReview[];
  totalCount: number;
  averageScore: number;
};

export type AdminReviewsResponse = {
  reviews: AdminReview[];
  counts: {
    pending: number;
    approved: number;
    rejected: number;
    all: number;
  };
};

export const usePublicReviews = (limit = 50) => {
  return useQuery<PublicReviewsResponse>(
    ["publicReviews", limit],
    () => apiClient.get<PublicReviewsResponse>(`/api/reviews?limit=${limit}`),
    { staleTime: 60_000 }
  );
};

export const useSubmitReview = () => {
  const { token } = useAuth();
  const qc = useQueryClient();

  return useMutation(
    (payload: {
      authorName: string;
      score: number;
      comment: string;
      areaName?: string;
      serviceType?: string;
    }) =>
      apiClient.post<{ message: string; review: AdminReview }>(
        "/api/reviews",
        payload,
        token ? { token } : undefined
      ),
    {
      onSuccess: () => {
        qc.invalidateQueries(["adminReviews"]);
      },
    }
  );
};

export const useAdminReviews = (status: "all" | ReviewStatus = "pending") => {
  const { token } = useAuth();
  return useQuery<AdminReviewsResponse>(
    ["adminReviews", status],
    () =>
      apiClient.get<AdminReviewsResponse>(
        `/api/admin-order/reviews?status=${status}`,
        { token: token || undefined }
      ),
    { enabled: Boolean(token) }
  );
};

export const useModerateReview = () => {
  const { token } = useAuth();
  const qc = useQueryClient();

  return useMutation(
    ({
      reviewId,
      status,
      featured,
    }: {
      reviewId: string;
      status?: ReviewStatus;
      featured?: boolean;
    }) =>
      apiClient.patch<{ review: AdminReview }>(
        `/api/admin-order/reviews/${reviewId}`,
        { status, featured },
        { token: token || undefined }
      ),
    {
      onSuccess: () => {
        qc.invalidateQueries(["adminReviews"]);
        qc.invalidateQueries(["publicReviews"]);
      },
    }
  );
};

export const useDeleteReview = () => {
  const { token } = useAuth();
  const qc = useQueryClient();

  return useMutation(
    (reviewId: string) =>
      apiClient.delete<{ ok: boolean }>(
        `/api/admin-order/reviews/${reviewId}`,
        { token: token || undefined }
      ),
    {
      onSuccess: () => {
        qc.invalidateQueries(["adminReviews"]);
        qc.invalidateQueries(["publicReviews"]);
      },
    }
  );
};
