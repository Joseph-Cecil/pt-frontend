import { Order } from "@/types";
import { useAuth } from "@/auth/AuthProvider";
import { useMutation, useQuery } from "react-query";
import { toast } from "sonner";
import apiClient from "@/lib/apiClient";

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
      refetchInterval: 5000,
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
  }[];
  deliveryDetails: {
    email: string;
    name: string;
    phoneNumber: string;
    areaName: string;
    streetName: string;
    houseNumber: string;
  };
  totalAmount;
  restaurantId: string;
};

export const useCreateCheckoutSession = () => {
  const { token } = useAuth();

  const createCheckoutSessionRequest = async (
    checkoutSessionRequest: CheckoutSessionRequest
  ) => {
    console.log("Creating checkout session");

    if (!token) throw new Error("Not authenticated");

    return apiClient.post(
      '/api/order/checkout/create-checkout-session',
      checkoutSessionRequest,
      { token }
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

  const rateOrderRequest = async ({ orderId, rating }: { orderId: string; rating: { score: number; comment?: string } }) => {
    if (!token) throw new Error("Not authenticated");

    return apiClient.post(
      `/api/order/${orderId}/rate`,
      rating,
      { token }
    );
  };

  const { mutateAsync: rateOrder, isLoading } = useMutation(rateOrderRequest);

  return { rateOrder, isLoading };
};

