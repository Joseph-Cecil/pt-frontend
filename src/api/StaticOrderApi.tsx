import { useQuery, useMutation, useQueryClient } from "react-query";
import { apiFetch } from "./apiFetch";

const EMPTY_STATIC_ORDERS: never[] = [];

type CreateStaticOrderRequest = {
  staticOrder: string;
  name: string;
  // String: a numeric phone loses the leading zero every Ghanaian number has
  phoneNumber: string;
  location: string;
  deliveryLocation: string;
  additionalInfo: string;
  voiceNoteUrl?: string | null;
  voiceNotePublicId?: string | null;
  photoUrls?: string[];
  photoPublicIds?: string[];
  promoCode?: string;
};

export const useCreateStaticOrder = () => {
  const {
    mutateAsync: createStaticOrder,
    isLoading,
    isError,
    isSuccess,
    error,
  } = useMutation(async (staticOrder: CreateStaticOrderRequest) => {
    const res = await apiFetch("/api/make-request", {
      method: "POST",
      body: JSON.stringify(staticOrder),
    });
    if (!res.ok) {
      const text = await res.text();
      try {
        const data = JSON.parse(text);
        throw new Error(data.message || "Failed to make special order");
      } catch {
        throw new Error(text || "Failed to make special order");
      }
    }
    return res.json();
  });

  return { createStaticOrder, isLoading, isError, isSuccess, error };
};

export const useGetAllStaticOrdersAdmin = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["allStaticOrdersAdmin"],
    queryFn: async () => {
      const res = await apiFetch("/api/make-request/admin-static-orders?limit=200");
      if (!res.ok) throw new Error("Failed to fetch static orders");
      return res.json();
    },
  });
  // The endpoint is paginated now; `data` used to be a bare array.
  return {
    staticOrders: data?.orders ?? EMPTY_STATIC_ORDERS,
    pagination: data?.pagination,
    isLoading,
    error,
  };
};

export const useReassignStaticOrder = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: reassignStaticOrder, isLoading } = useMutation({
    mutationFn: async ({ orderId, deliveryPersonnelId }: { orderId: string; deliveryPersonnelId: string }) => {
      const res = await apiFetch(`/api/make-request/admin-static-orders/${orderId}/reassign`, {
        method: "PATCH",
        body: JSON.stringify({ deliveryPersonnelId }),
      });
      if (!res.ok) throw new Error("Failed to re-assign static order");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allStaticOrdersAdmin"] });
    },
  });
  return { reassignStaticOrder, isLoading };
};

export type UploadedStaticMedia = {
  url: string;
  bytes?: number;
  publicId?: string;
  resourceType?: string;
  duration?: number;
};

export const uploadStaticMedia = async (file: File) => {
  const body = new FormData();
  body.append("file", file);
  const res = await apiFetch("/api/make-request/media", { method: "POST", body });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    try {
      const data = JSON.parse(text);
      throw new Error(data.message || "Upload failed");
    } catch (err) {
      if (err instanceof Error && err.message !== "Upload failed") throw err;
      throw new Error("Upload failed — check your connection and try again");
    }
  }
  return res.json() as Promise<UploadedStaticMedia>;
};

export const useQuoteStaticOrder = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: quoteStaticOrder, isLoading } = useMutation({
    mutationFn: async ({
      orderId,
      goodsEstimateGhs,
      shoppingFeeGhs,
      deliveryFeeGhs,
    }: {
      orderId: string;
      goodsEstimateGhs: number;
      shoppingFeeGhs: number;
      deliveryFeeGhs: number;
    }) => {
      const res = await apiFetch(`/api/make-request/admin-static-orders/${orderId}/quote`, {
        method: "POST",
        body: JSON.stringify({ goodsEstimateGhs, shoppingFeeGhs, deliveryFeeGhs }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message || "Failed to send quote");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allStaticOrdersAdmin"] });
    },
  });
  return { quoteStaticOrder, isLoading };
};

export const respondStaticQuote = async (orderId: string, accept: boolean, trackingId: string) => {
  const res = await apiFetch(`/api/make-request/${orderId}/respond-quote`, {
    method: "POST",
    body: JSON.stringify({ accept, trackingId }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message || "Could not reply to quote");
  }
  return res.json();
};
