import { Order } from "@/types";
import { useAuth } from "@/auth/AuthProvider";
import { useMutation, useQuery } from "react-query";
import { toast } from "sonner";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const useGetMyorders = () => {
  const { token } = useAuth();

  const getMyordersRequest = async (): Promise<Order[]> => {
    const response = await fetch(`${API_BASE_URL}/api/order`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to get orders");
    }

    return response.json();
  };
  const { data: orders, isLoading } = useQuery(
    "fetchMyOrders",
    getMyordersRequest,
    {
      refetchInterval: 5000,
    }
  );

  return {orders, isLoading};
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
    console.log("I have been called");

    const response = await fetch(
      `${API_BASE_URL}/api/order/checkout/create-checkout-session`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(checkoutSessionRequest),
      }
    );

    if (!response.ok) {
      throw new Error("Unable to create checkout session");
    }

    return response.json();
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
    const response = await fetch(`${API_BASE_URL}/api/order/${orderId}/rate`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(rating),
    });

    if (!response.ok) {
      throw new Error("Failed to submit rating");
    }

    return response.json();
  };

  const { mutateAsync: rateOrder, isLoading } = useMutation(rateOrderRequest);

  return { rateOrder, isLoading };
};
