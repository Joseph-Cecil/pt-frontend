import { useQuery, useMutation, useQueryClient } from "react-query";
import { apiFetch } from "./apiFetch";

const EMPTY_ORDERS: never[] = [];
const EMPTY_SHOPS: never[] = [];

export const useGetAllOrders = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["allOrders"],
    queryFn: async () => {
      const res = await apiFetch("/api/admin-order/orders");
      if (!res.ok) throw new Error("Failed to fetch all orders");
      return res.json();
    },
  });
  return {
    orders: data?.orders ?? EMPTY_ORDERS,
    metrics: data?.metrics ?? { totalCollected: 0 },
    isLoading,
    error,
  };
};

export const useGetOrder = () => {
  const { data: order, isLoading, error } = useQuery(
    ["order"],
    async () => {
      const res = await apiFetch("/api/admin-order/orders/");
      if (!res.ok) throw new Error("Failed to fetch order");
      return res.json();
    },
    { enabled: false }
  );
  return { order, isLoading, error };
};

export const useAdminUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: updateOrderStatus, isLoading } = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      const res = await apiFetch(`/api/admin-order/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update order status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allOrders"] });
    },
  });
  return { updateOrderStatus, isLoading };
};

export const useGetAllShops = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["allShops"],
    queryFn: async () => {
      const res = await apiFetch("/api/restaurant/all");
      if (!res.ok) throw new Error("Failed to fetch shops");
      return res.json();
    },
  });
  return { shops: data ?? EMPTY_SHOPS, isLoading, error };
};

export const useVerifyShop = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: verifyShop, isLoading } = useMutation({
    mutationFn: async ({ restaurantId, verified }: { restaurantId: string; verified: boolean }) => {
      const res = await apiFetch(`/api/admin-order/restaurants/${restaurantId}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ verified }),
      });
      if (!res.ok) throw new Error("Failed to verify shop");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allShops"] });
    },
  });
  return { verifyShop, isLoading };
};

export const useDisableShop = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: disableShop, isLoading } = useMutation({
    mutationFn: async ({ restaurantId, disabled }: { restaurantId: string; disabled: boolean }) => {
      const res = await apiFetch(`/api/admin-order/restaurants/${restaurantId}/disable`, {
        method: "PATCH",
        body: JSON.stringify({ disabled }),
      });
      if (!res.ok) throw new Error("Failed to update shop status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allShops"] });
    },
  });
  return { disableShop, isLoading };
};

export const useGetAllMobileMoneyRequests = () =>
  useQuery(["mobileMoneyAll"], async () => {
    const res = await apiFetch("/api/mobile-money/all");
    if (!res.ok) throw new Error("Failed to fetch mobile money requests");
    return res.json();
  });

export const useReassignMobileMoney = () => {
  const reassign = async ({ requestId, deliveryPersonnelId }: { requestId: string; deliveryPersonnelId: string }) => {
    const res = await apiFetch("/api/mobile-money/reassign", {
      method: "POST",
      body: JSON.stringify({ requestId, deliveryPersonnelId }),
    });
    if (!res.ok) throw new Error("Failed to reassign request");
    return res.json();
  };
  return { reassign };
};

export const useUpdateMobileMoneyStatus = () => {
  const updateStatus = async ({ requestId, status }: { requestId: string; status: string }) => {
    const res = await apiFetch("/api/mobile-money/status", {
      method: "POST",
      body: JSON.stringify({ requestId, status }),
    });
    if (!res.ok) throw new Error("Failed to update status");
    return res.json();
  };
  return { updateStatus };
};

export const useGetSettings = () =>
  useQuery(["adminSettings"], async () => {
    const res = await apiFetch("/api/admin-order/settings");
    if (!res.ok) throw new Error("Failed to fetch settings");
    return res.json();
  });

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();
  const update = async (payload: {
    deliveryFeePercentage?: number;
    serviceFeePercentage?: number;
    effectiveFrom?: string;
    defaultDeliveryFee?: number;
    defaultServiceFeePercent?: number;
    mobileMoneyFeeSharePercentage?: number;
  }) => {
    const res = await apiFetch("/api/admin-order/settings", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to update settings");
    const data = await res.json();
    await queryClient.invalidateQueries(["adminSettings"]);
    await queryClient.invalidateQueries(["adminPayouts"]);
    return data;
  };
  return { update };
};

export const useGetPayouts = (params?: { weekStart?: string; weekEnd?: string }) => {
  const search = params ? `?${new URLSearchParams(params as any).toString()}` : "";
  return useQuery(["adminPayouts", search], async () => {
    const res = await apiFetch(`/api/admin-order/payouts${search}`);
    if (!res.ok) throw new Error("Failed to fetch payouts");
    return res.json();
  });
};

export const useTogglePayoutPaid = () => {
  const queryClient = useQueryClient();
  const toggle = async (payoutId: string) => {
    const res = await apiFetch(`/api/admin-order/payouts/${payoutId}/toggle-paid`, {
      method: "PATCH",
    });
    if (!res.ok) throw new Error("Failed to toggle paid");
    const data = await res.json();
    await queryClient.invalidateQueries(["adminPayouts"]);
    await queryClient.invalidateQueries(["deliveryOrders"]);
    return data;
  };
  return { toggle };
};

export const useGetAdminAnalytics = () =>
  useQuery(["adminAnalytics"], async () => {
    const res = await apiFetch("/api/admin-order/analytics");
    if (!res.ok) throw new Error("Failed to fetch analytics");
    return res.json();
  });

export const useAdminProducts = () =>
  useQuery(["adminProducts"], async () => {
    const res = await apiFetch("/api/products?includeInactive=true");
    if (!res.ok) {
      const message = (await res.json().catch(() => ({}))).message || "Failed to fetch products";
      throw new Error(message);
    }
    return res.json();
  });

type CreateProductPayload = {
  name: string;
  brand?: string;
  price: number;
  category: string;
  description?: string;
  tags?: string[];
  isActive?: boolean;
  imageBase64?: string | null;
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateProductPayload) => {
      const res = await apiFetch("/api/products", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to create product");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminProducts"] });
    },
  });
};
