import { useQuery, useMutation, useQueryClient } from "react-query";
import { apiFetch } from "./apiFetch";

const EMPTY_STATIC_ORDERS: never[] = [];

type CreateStaticOrderRequest = {
  staticOrder: string;
  name: string;
  phoneNumber: number;
  location: string;
  deliveryLocation: string;
  additionalInfo: string;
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
      const res = await apiFetch("/api/make-request/admin-static-orders");
      if (!res.ok) throw new Error("Failed to fetch static orders");
      return res.json();
    },
  });
  return { staticOrders: data ?? EMPTY_STATIC_ORDERS, isLoading, error };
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
