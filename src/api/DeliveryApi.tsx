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