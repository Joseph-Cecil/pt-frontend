import { Order, Restaurant } from "@/types";
import { useMutation, useQuery } from "react-query";
import { toast } from "sonner";
import { apiFetch } from "./apiFetch";

export const useGetMyRestaurant = () => {
  const { data: restaurant, isLoading } = useQuery(
    "fetchMyRestaurant",
    async (): Promise<Restaurant> => {
      const res = await apiFetch("/api/my/restaurant");
      if (!res.ok) throw new Error("Failed to get restaurant");
      return res.json();
    }
  );
  return { restaurant, isLoading };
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
  const {
    mutate: updateRestaurant,
    isLoading,
    error,
    isSuccess,
  } = useMutation(async (restaurantFormData: FormData): Promise<Restaurant> => {
    const res = await apiFetch("/api/my/restaurant", { method: "PUT", body: restaurantFormData });
    if (!res.ok) throw new Error("Failed to update restaurant");
    return res.json();
  });

  if (isSuccess) toast.success("Restaurant Updated");
  if (error) toast.error("Unable to update restaurant");

  return { updateRestaurant, isLoading };
};

export const useGetMyRestaurantOrders = () => {
  const { data: orders = [], isLoading, error } = useQuery(
    "fetchMyRestaurantOrders",
    async (): Promise<Order[]> => {
      const res = await apiFetch("/api/my/restaurant/order");
      if (!res.ok) {
        if (res.status === 403) throw new Error("You don't have permission to access orders.");
        throw new Error("Failed to fetch restaurant orders");
      }
      return res.json();
    },
    {
      refetchInterval: 5000,
      onError: (err) => {
        console.error("Error in restaurant orders query:", err);
      },
    }
  );
  return { orders, isLoading, error };
};

type UpdateOrderStatusRequest = { orderId: string; status: string };

export const useUpdateMyRestaurantOrder = () => {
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
    if (!res.ok) throw new Error("Failed to update status");
    return res.json();
  });

  if (isSuccess) toast.success("Order updated");
  if (isError) { toast.error("Unable to update order"); reset(); }

  return { updateRestaurantStatus, isLoading };
};
