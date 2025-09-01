import { useQuery, useMutation, useQueryClient } from "react-query";
import { useAuth } from "@/auth/AuthProvider";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

type CreateStaticOrderRequest = {
  staticOrder: string;
  name: string;
  phoneNumber: number;
  location: string;
  deliveryLocation: string;
  additionalInfo: string;
};

export const useCreateStaticOrder = () => {
  const createStaticOrderRequest = async (staticOrder: CreateStaticOrderRequest) => {
    const response = await fetch(`${API_BASE_URL}/api/make-request`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(staticOrder),
    });

    if (!response.ok) {
      const text = await response.text(); // Read the response as text
      try {
        const data = JSON.parse(text); // Try to parse the response as JSON
        throw new Error(data.message || "Failed to make special order");
      } catch {
        // If parsing fails, throw the text response
        throw new Error(text || "Failed to make special order");
      }
    }

    return response.json();
  };

  const {
    mutateAsync: createStaticOrder,
    isLoading,
    isError,
    isSuccess,
    error,
  } = useMutation(createStaticOrderRequest);

  return {
    createStaticOrder,
    isLoading,
    isError,
    isSuccess,
    error,
  };
};

export const useGetAllStaticOrdersAdmin = () => {
  const { token } = useAuth();
  const getAllStaticOrdersRequest = async () => {
    const response = await fetch(`${API_BASE_URL}/api/make-request/admin-static-orders`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error("Failed to fetch static orders");
    return response.json();
  };
  const { data, isLoading, error } = useQuery({
    queryKey: ["allStaticOrdersAdmin"],
    queryFn: getAllStaticOrdersRequest,
  });
  return { staticOrders: data || [], isLoading, error };
};

export const useReassignStaticOrder = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const reassignStaticOrderRequest = async ({ orderId, deliveryPersonnelId }: { orderId: string; deliveryPersonnelId: string }) => {
    const response = await fetch(`${API_BASE_URL}/api/make-request/admin-static-orders/${orderId}/reassign`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ deliveryPersonnelId }),
    });
    if (!response.ok) throw new Error("Failed to re-assign static order");
    return response.json();
  };
  const { mutateAsync: reassignStaticOrder, isLoading } = useMutation({
    mutationFn: reassignStaticOrderRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allStaticOrdersAdmin"] });
    },
  });
  return { reassignStaticOrder, isLoading };
};
