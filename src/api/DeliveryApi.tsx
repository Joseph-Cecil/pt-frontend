import { useQuery, useMutation, useQueryClient } from "react-query";
import { useAuth } from "@/auth/AuthProvider";
import apiClient from "@/lib/apiClient";

export const useGetDeliveryOrders = () => {
  const { token } = useAuth();

  const getDeliveryOrdersRequest = async () => {
    if (!token) throw new Error("Not authenticated");
    return apiClient.get('/api/delivery/orders', undefined, { token });
  };

  const { data: orders, isLoading, error } = useQuery({
    queryKey: ["deliveryOrders"],
    queryFn: getDeliveryOrdersRequest,
    enabled: !!token,
  });

  return { orders, isLoading, error };
};

export const useAssignOrder = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const assignOrderRequest = async (orderId: string) => {
    if (!token) throw new Error("Not authenticated");
    return apiClient.post(`/api/delivery/orders/${orderId}/assign`, undefined, { token });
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
    if (!token) throw new Error("Not authenticated");
    return apiClient.patch(
      `/api/delivery/orders/${orderId}/status`,
      { status, paidAmount },
      { token }
    );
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
    if (!token) throw new Error("Not authenticated");
    return apiClient.get('/api/mobile-money/assigned', undefined, { token });
  }, {
    enabled: !!token,
  });
};

export const useUpdateAssignedMobileMoneyStatus = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const { mutateAsync: updateStatus, isLoading } = useMutation(
    async ({ requestId, status }: { requestId: string; status: string }) => {
      if (!token) throw new Error("Not authenticated");
      return apiClient.post(
        '/api/mobile-money/status',
        { requestId, status },
        { token }
      );
    },
    {
      onSuccess: () => queryClient.invalidateQueries(["assignedMobileMoney"])
    }
  );

  return { updateStatus, isLoading };
};

export const useGetMyWeeklyPayout = () => {
  const { token } = useAuth();
  return useQuery(["myWeeklyPayout"], async () => {
    if (!token) throw new Error("Not authenticated");
    return apiClient.get('/api/delivery/payout/weekly', undefined, { token });
  }, {
    enabled: !!token,
  });
};