import { Order } from "@/types";
import { useAuth } from "@/auth/AuthProvider";
import { useMutation, useQuery } from "react-query";
import { toast } from "sonner";
import apiClient from "@/lib/apiClient";
import { LIVE_POLL_MS, livePollInterval } from "@/utils/livePoll";

export const useGetMyorders = () => {
  const { token } = useAuth();

  const getMyordersRequest = async (): Promise<Order[]> => {
    if (!token) throw new Error("Not authenticated");
    return apiClient.get<Order[]>('/api/order', undefined, { token });
  };

  const { data: orders, isLoading } = useQuery(
    "fetchMyOrders",
    getMyordersRequest,
    {
      refetchInterval: () => livePollInterval(LIVE_POLL_MS.orders),
      enabled: !!token,
    }
  );

  return { orders, isLoading };
};

type CheckoutSessionRequest = {
  cartItems: {
    menuItemId: string;
    name: string;
    quantity: string;
    price?: number;
  }[];
  deliveryDetails: {
    email: string;
    name: string;
    phoneNumber: string;
    areaName: string;
    streetName: string;
    houseNumber: string;
  };
  totalAmount: number;
  restaurantId: string;
  deliveryAreaId?: string;
  savedAddressId?: string;
  tipGhs?: number;
  idempotencyKey?: string;
};

export const useCreateCheckoutSession = () => {
  const { token } = useAuth();

  const createCheckoutSessionRequest = async (
    checkoutSessionRequest: CheckoutSessionRequest
  ) => {
    if (!token) throw new Error("Not authenticated");

    const idempotencyKey =
      checkoutSessionRequest.idempotencyKey ||
      (typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `chk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);

    return apiClient.post(
      "/api/order/checkout/create-checkout-session",
      { ...checkoutSessionRequest, idempotencyKey },
      {
        token,
        headers: { "Idempotency-Key": idempotencyKey },
      }
    );
  };

  const {
    mutateAsync: createCheckoutSession,
    isLoading,
    error,
    reset,
  } = useMutation(createCheckoutSessionRequest);

  if (error) {
    toast.error(error.toString());
    reset();
  }

  return {
    createCheckoutSession,
    isLoading,
  };
};

export const useRateOrder = () => {
  const { token } = useAuth();

  const rateOrderRequest = async ({
    orderId,
    rating,
  }: {
    orderId: string;
    rating: { score: number; comment?: string; riderScore?: number; riderComment?: string };
  }) => {
    if (!token) throw new Error("Not authenticated");

    return apiClient.post(`/api/order/${orderId}/rate`, rating, { token });
  };

  const { mutateAsync: rateOrder, isLoading } = useMutation(rateOrderRequest);

  return { rateOrder, isLoading };
};

export type MyJobs = {
  shopOrders: Order[];
  staticOrders: any[];
  gasOrders: any[];
  wellnessOrders: any[];
  mobileMoney: any[];
  binRequests?: any[];
};

export const useGetMyJobs = ({ enabled = true }: { enabled?: boolean } = {}) => {
  const { token } = useAuth();

  const { data, isLoading } = useQuery(
    "fetchMyJobs",
    async (): Promise<MyJobs> => {
      if (!token) throw new Error("Not authenticated");
      return apiClient.get<MyJobs>("/api/me/jobs", undefined, { token });
    },
    {
      refetchInterval: () => livePollInterval(LIVE_POLL_MS.jobs),
      enabled: !!token && enabled,
    }
  );

  return { jobs: data, isLoading };
};

export const useCancellationQuote = (orderId?: string) => {
  const { token } = useAuth();
  return useQuery(
    ["cancellationQuote", orderId],
    async () => {
      if (!token || !orderId) throw new Error("Missing");
      return apiClient.get(`/api/order/${orderId}/cancellation-quote`, undefined, { token });
    },
    { enabled: !!token && !!orderId }
  );
};

