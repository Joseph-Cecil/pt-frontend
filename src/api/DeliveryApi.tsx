import { useQuery, useMutation, useQueryClient } from "react-query";
import { useAuth } from "@/auth/AuthProvider";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

export const useGetDeliveryOrders = () => {
  const { token } = useAuth();

  const getDeliveryOrdersRequest = async () => {
    const response = await fetch(`${API_BASE_URL}/api/delivery/orders`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch delivery orders");
    }

    return response.json();
  };

  const { data: orders, isLoading, error } = useQuery({
    queryKey: ["deliveryOrders"],
    queryFn: getDeliveryOrdersRequest,
  });

  return { orders, isLoading, error };
};

export const useAssignOrder = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const assignOrderRequest = async (orderId: string) => {
    const response = await fetch(`${API_BASE_URL}/api/delivery/orders/${orderId}/assign`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to assign order");
    }

    return response.json();
  };

  const { mutateAsync: assignOrder, isLoading } = useMutation({
    mutationFn: assignOrderRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deliveryOrders"] });
    },
  });

  return { assignOrder, isLoading };
};

export const useUpdateDeliveryOrderStatus = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const updateOrderStatusRequest = async ({ 
    orderId, 
    status, 
    paidAmount 
  }: { 
    orderId: string; 
    status: string; 
    paidAmount?: number; 
  }) => {
    const response = await fetch(`${API_BASE_URL}/api/delivery/orders/${orderId}/status`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status, paidAmount }),
    });

    if (!response.ok) {
      throw new Error("Failed to update order status");
    }

    return response.json();
  };

  const { mutateAsync: updateOrderStatus, isLoading } = useMutation({
    mutationFn: updateOrderStatusRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deliveryOrders"] });
    },
  });

  return { updateOrderStatus, isLoading };
}; 

// Mobile Money - Delivery APIs
export const useGetAssignedMobileMoney = () => {
  const { token } = useAuth();
  return useQuery(["assignedMobileMoney"], async () => {
    const res = await fetch(`${API_BASE_URL}/api/mobile-money/assigned`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error("Failed to fetch assigned mobile money requests");
    return res.json();
  });
};

export const useUpdateAssignedMobileMoneyStatus = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const { mutateAsync: updateStatus, isLoading } = useMutation(async ({ requestId, status }: { requestId: string; status: string }) => {
    const res = await fetch(`${API_BASE_URL}/api/mobile-money/status`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ requestId, status })
    });
    if (!res.ok) throw new Error("Failed to update status");
    return res.json();
  }, {
    onSuccess: () => queryClient.invalidateQueries(["assignedMobileMoney"]) 
  });
  return { updateStatus, isLoading };
};

export const useGetMyWeeklyPayout = () => {
  const { token } = useAuth();
  return useQuery(["myWeeklyPayout"], async () => {
    const res = await fetch(`${API_BASE_URL}/api/delivery/payout/weekly`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error("Failed to fetch weekly payout");
    return res.json();
  });
};