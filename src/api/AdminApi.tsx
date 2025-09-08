import { useQuery, useMutation, useQueryClient } from "react-query";
import { useAuth } from "@/auth/AuthProvider";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

export const useGetAllOrders = () => {
  const { token } = useAuth();

  const getAllOrdersRequest = async () => {
    const response = await fetch(`${API_BASE_URL}/api/admin-order/orders`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch all orders");
    }

    return response.json();
  };

  const { data, isLoading, error } = useQuery({
    queryKey: ["allOrders"],
    queryFn: getAllOrdersRequest,
  });

  return { 
    orders: data?.orders || [], 
    metrics: data?.metrics || { totalCollected: 0 },
    isLoading, 
    error 
  };
};

export const useGetOrder = () => {
  const { token } = useAuth();

  const getOrderRequest = async (orderId: string) => {
    const response = await fetch(`${API_BASE_URL}/api/admin-order/orders/${orderId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch order");
    }

    return response.json();
  };

  const { data: order, isLoading, error } = useQuery(
    ["order"],
    () => getOrderRequest(""), // This will be called with the actual orderId when needed
    { enabled: false }
  );

  return { order, isLoading, error };
};

export const useAdminUpdateOrderStatus = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const updateOrderStatusRequest = async ({ 
    orderId, 
    status 
  }: { 
    orderId: string; 
    status: string; 
  }) => {
    const response = await fetch(`${API_BASE_URL}/api/admin-order/orders/${orderId}/status`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      throw new Error("Failed to update order status");
    }

    return response.json();
  };

  const { mutateAsync: updateOrderStatus, isLoading } = useMutation({
    mutationFn: updateOrderStatusRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allOrders"] });
    },
  });

  return { updateOrderStatus, isLoading };
}; 

export const useGetAllShops = () => {
  const { token } = useAuth();
  const getAllShopsRequest = async () => {
    const response = await fetch(`${API_BASE_URL}/api/restaurant/all`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error("Failed to fetch shops");
    return response.json();
  };
  const { data, isLoading, error } = useQuery({
    queryKey: ["allShops"],
    queryFn: getAllShopsRequest,
  });
  return { shops: data || [], isLoading, error };
};

export const useVerifyShop = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const verifyShopRequest = async ({ restaurantId, verified }: { restaurantId: string; verified: boolean }) => {
    const response = await fetch(`${API_BASE_URL}/api/admin-order/restaurants/${restaurantId}/verify`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ verified }),
    });
    if (!response.ok) throw new Error("Failed to verify shop");
    return response.json();
  };
  const { mutateAsync: verifyShop, isLoading } = useMutation({
    mutationFn: verifyShopRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allShops"] });
    },
  });
  return { verifyShop, isLoading };
};

export const useDisableShop = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const disableShopRequest = async ({ restaurantId, disabled }: { restaurantId: string; disabled: boolean }) => {
    const response = await fetch(`${API_BASE_URL}/api/admin-order/restaurants/${restaurantId}/disable`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ disabled }),
    });
    if (!response.ok) throw new Error("Failed to update shop status");
    return response.json();
  };
  const { mutateAsync: disableShop, isLoading } = useMutation({
    mutationFn: disableShopRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allShops"] });
    },
  });
  return { disableShop, isLoading };
}; 

// Mobile Money Admin APIs
export const useGetAllMobileMoneyRequests = () => {
  const { token } = useAuth();
  return useQuery(["mobileMoneyAll"], async () => {
    const res = await fetch(`${API_BASE_URL}/api/mobile-money/all`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error("Failed to fetch mobile money requests");
    return res.json();
  });
};

export const useReassignMobileMoney = () => {
  const { token } = useAuth();
  const reassign = async ({ requestId, deliveryPersonnelId }: { requestId: string; deliveryPersonnelId: string }) => {
    const res = await fetch(`${API_BASE_URL}/api/mobile-money/reassign`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ requestId, deliveryPersonnelId })
    });
    if (!res.ok) throw new Error("Failed to reassign request");
    return res.json();
  };
  return { reassign };
};

export const useUpdateMobileMoneyStatus = () => {
  const { token } = useAuth();
  const updateStatus = async ({ requestId, status }: { requestId: string; status: string }) => {
    const res = await fetch(`${API_BASE_URL}/api/mobile-money/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ requestId, status })
    });
    if (!res.ok) throw new Error("Failed to update status");
    return res.json();
  };
  return { updateStatus };
};

// Settings APIs
export const useGetSettings = () => {
  const { token } = useAuth();
  return useQuery(["adminSettings"], async () => {
    const res = await fetch(`${API_BASE_URL}/api/admin-order/settings`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Failed to fetch settings");
    return res.json();
  });
};

export const useUpdateSettings = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const mutate = async (payload: { deliveryFeePercentage?: number; serviceFeePercentage?: number; effectiveFrom?: string; defaultDeliveryFee?: number; defaultServiceFeePercent?: number; mobileMoneyFeeSharePercentage?: number }) => {
    const res = await fetch(`${API_BASE_URL}/api/admin-order/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("Failed to update settings");
    return res.json();
  };
  return {
    update: async (payload: { deliveryFeePercentage?: number; serviceFeePercentage?: number; effectiveFrom?: string; defaultDeliveryFee?: number; defaultServiceFeePercent?: number; mobileMoneyFeeSharePercentage?: number }) => {
      const res = await mutate(payload);
      await queryClient.invalidateQueries(["adminSettings"]);
      await queryClient.invalidateQueries(["adminPayouts"]);
      return res;
    }
  };
};

// Payouts APIs
export const useGetPayouts = (params?: { weekStart?: string; weekEnd?: string }) => {
  const { token } = useAuth();
  const search = params ? `?${new URLSearchParams(params as any).toString()}` : "";
  return useQuery(["adminPayouts", search], async () => {
    const res = await fetch(`${API_BASE_URL}/api/admin-order/payouts${search}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Failed to fetch payouts");
    return res.json();
  });
};

export const useTogglePayoutPaid = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const toggle = async (payoutId: string) => {
    const res = await fetch(`${API_BASE_URL}/api/admin-order/payouts/${payoutId}/toggle-paid`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Failed to toggle paid");
    return res.json();
  };
  return {
    toggle: async (payoutId: string) => {
      const res = await toggle(payoutId);
      await queryClient.invalidateQueries(["adminPayouts"]);
      await queryClient.invalidateQueries(["deliveryOrders"]);
      return res;
    }
  };
};

// Analytics API
export const useGetAdminAnalytics = () => {
  const { token } = useAuth();
  return useQuery(["adminAnalytics"], async () => {
    const res = await fetch(`${API_BASE_URL}/api/admin-order/analytics`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Failed to fetch analytics");
    return res.json();
  });
};