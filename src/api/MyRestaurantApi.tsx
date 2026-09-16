import { Order, Restaurant } from "@/types";
import { useMutation, useQuery, useQueryClient } from "react-query";
import { toast } from "sonner";
import { apiFetch } from "./apiFetch";
import { LIVE_POLL_MS, livePollInterval } from "@/utils/livePoll";

export const useGetMyRestaurant = () => {
  const { data: restaurant, isLoading, isError } = useQuery(
    "fetchMyRestaurant",
    async (): Promise<Restaurant | null> => {
      const res = await apiFetch("/api/my/restaurant");
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to get restaurant");
      return res.json();
    },
    { retry: false }
  );
  return { restaurant: restaurant ?? undefined, isLoading, isError };
};

export const useCreateMyRestaurant = () => {
  const {
    mutate: createRestaurant,
    isLoading,
    isSuccess,
    error,
  } = useMutation(async (restaurantFormData: FormData): Promise<Restaurant> => {
    const res = await apiFetch("/api/my/restaurant", { method: "POST", body: restaurantFormData });
    if (!res.ok) throw new Error("Failed to create restaurant");
    return res.json();
  });

  if (isSuccess) toast.success("Restaurant created!");
  if (error) toast.error("Unable to update restaurant");

  return { createRestaurant, isLoading };
};

export const useUpdateMyRestaurant = () => {
  const queryClient = useQueryClient();
  const {
    mutate: updateRestaurant,
    isLoading,
    error,
    isSuccess,
  } = useMutation(async (restaurantFormData: FormData): Promise<Restaurant> => {
    const res = await apiFetch("/api/my/restaurant", { method: "PUT", body: restaurantFormData });
    if (!res.ok) throw new Error("Failed to update restaurant");
    return res.json();
  }, {
    onSuccess: () => {
      queryClient.invalidateQueries("fetchMyRestaurant");
    },
  });

  if (isSuccess) toast.success("Restaurant Updated");
  if (error) toast.error("Unable to update restaurant");

  return { updateRestaurant, isLoading };
};

export const useGetMyRestaurantOrders = (enabled = true) => {
  const { data: orders = [], isLoading, error } = useQuery(
    "fetchMyRestaurantOrders",
    async (): Promise<Order[]> => {
      const res = await apiFetch("/api/my/restaurant/order");
      if (res.status === 404) return [];
      if (!res.ok) {
        if (res.status === 403) throw new Error("You don't have permission to access orders.");
        throw new Error("Failed to fetch restaurant orders");
      }
      return res.json();
    },
    {
      enabled,
      refetchInterval: enabled ? () => livePollInterval(LIVE_POLL_MS.vendorOrders) : false,
      retry: false,
      onError: (err) => {
        console.error("Error in restaurant orders query:", err);
      },
    }
  );
  return { orders, isLoading, error };
};

type UpdateOrderStatusRequest = { orderId: string; status: string };

export const useUpdateMyRestaurantOrder = () => {
  const queryClient = useQueryClient();
  const {
    mutateAsync: updateRestaurantStatus,
    isLoading,
    isError,
    isSuccess,
    reset,
  } = useMutation(async (req: UpdateOrderStatusRequest) => {
    const res = await apiFetch(`/api/my/restaurant/order/${req.orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: req.status }),
    });
    if (!res.ok) {
      // Surface the server's reason. The generic message hid actionable ones,
      // such as "confirm the price of the custom items before marking ready".
      const body = await res.json().catch(() => null);
      throw new Error(body?.message || "Failed to update status");
    }
    return res.json();
  }, {
    onSuccess: () => {
      toast.success("Order updated");
      queryClient.invalidateQueries("fetchMyRestaurantOrders");
    },
    onError: (err: any) => {
      toast.error(err?.message || "Unable to update order");
      reset();
    },
  });

  return { updateRestaurantStatus, isLoading };
};

type ConfirmPricesRequest = {
  orderId: string;
  prices: { menuItemId: string; price: number }[];
};

/** Shop replaces the customer's estimates on custom items with real prices. */
export const useConfirmCustomItemPrices = () => {
  const queryClient = useQueryClient();

  const { mutateAsync: confirmPrices, isLoading } = useMutation(
    async (req: ConfirmPricesRequest) => {
      const res = await apiFetch(`/api/my/restaurant/order/${req.orderId}/custom-prices`, {
        method: "PATCH",
        body: JSON.stringify({ prices: req.prices }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message || "Failed to confirm prices");
      }
      return res.json();
    },
    {
      onSuccess: () => {
        toast.success("Prices confirmed", {
          description: "The customer has been told the updated total.",
        });
        queryClient.invalidateQueries("fetchMyRestaurantOrders");
      },
      onError: (err: any) => {
        toast.error(err?.message || "Failed to confirm prices");
      },
    }
  );

  return { confirmPrices, isLoading };
};

type RejectOrderRequest = {
  orderId: string;
  reason: string;
  soldOutMenuItemIds?: string[];
};

export const useRejectRestaurantOrder = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: rejectOrder, isLoading } = useMutation(
    async (req: RejectOrderRequest) => {
      const res = await apiFetch(`/api/my/restaurant/order/${req.orderId}/reject`, {
        method: "POST",
        body: JSON.stringify({
          reason: req.reason,
          soldOutMenuItemIds: req.soldOutMenuItemIds || [],
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message || "Failed to reject order");
      }
      return res.json();
    },
    {
      onSuccess: () => {
        toast.success("Order rejected");
        queryClient.invalidateQueries("fetchMyRestaurantOrders");
        queryClient.invalidateQueries("fetchMyRestaurant");
      },
      onError: (err: any) => {
        toast.error(err?.message || "Could not reject");
      },
    }
  );
  return { rejectOrder, isLoading };
};
