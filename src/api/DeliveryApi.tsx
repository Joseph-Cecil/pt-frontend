import { useQuery, useMutation, useQueryClient } from "react-query";
import { useAuth } from "@/auth/AuthProvider";
import apiClient from "@/lib/apiClient";

export const useGetDeliveryOrders = () => {
  const { isAuthenticated } = useAuth();

  const getDeliveryOrdersRequest = async () => {
    return apiClient.get('/api/delivery/orders');
  };

  const { data: orders, isLoading, error } = useQuery({
    queryKey: ["deliveryOrders"],
    queryFn: getDeliveryOrdersRequest,
    enabled: isAuthenticated,
  });

  return { orders, isLoading, error };
};

export const useAssignOrder = () => {
  const queryClient = useQueryClient();

  const assignOrderRequest = async (orderId: string) => {
    return apiClient.post(`/api/delivery/orders/${orderId}/assign`);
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
    return apiClient.patch(
      `/api/delivery/orders/${orderId}/status`,
      { status, paidAmount }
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
  const { isAuthenticated } = useAuth();
  return useQuery(["assignedMobileMoney"], async () => {
    return apiClient.get('/api/mobile-money/assigned');
  }, {
    enabled: isAuthenticated,
  });
};

export const useUpdateAssignedMobileMoneyStatus = () => {
  const queryClient = useQueryClient();

  const { mutateAsync: updateStatus, isLoading } = useMutation(
    async ({ requestId, status }: { requestId: string; status: string }) => {
      return apiClient.post(
        '/api/mobile-money/status',
        { requestId, status }
      );
    },
    {
      onSuccess: () => queryClient.invalidateQueries(["assignedMobileMoney"])
    }
  );

  return { updateStatus, isLoading };
};

export const useGetMyWeeklyPayout = () => {
  const { isAuthenticated } = useAuth();
  return useQuery(["myWeeklyPayout"], async () => {
    return apiClient.get('/api/delivery/payout/weekly');
  }, {
    enabled: isAuthenticated,
  });
};