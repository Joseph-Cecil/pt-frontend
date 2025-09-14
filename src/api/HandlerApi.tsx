import { useQuery, useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Types
export type DeliveryPersonnel = {
  _id: string;
  name: string;
  email: string;
  phoneNumber: string;
  areaName: string;
  createdAt: string;
};

export type HandlerAnalytics = {
  period: string;
  totalSales: number;
  totalOrders: number;
  totalStaticOrders: number;
  totalMobileMoneyRequests: number;
  totalDeliveryPersonnelEarnings: number;
  handlerEarnings: number;
  deliveryPersonnelCount: number;
  personnelPerformance: PersonnelPerformance[];
};

export type PersonnelPerformance = {
  _id: string;
  name: string;
  email: string;
  phoneNumber: string;
  areaName: string;
  ordersCount: number;
  staticOrdersCount: number;
  mobileMoneyRequestsCount: number;
  totalSales: number;
  earnings: number;
};

export type Handler = {
  _id: string;
  name: string;
  email: string;
  phoneNumber: string;
  areaName: string;
  createdAt: string;
  deliveryPersonnelCount: number;
};

export type CreateDeliveryPersonnelRequest = {
  name: string;
  email: string;
  phoneNumber: string;
  areaName: string;
  streetName: string;
  houseNumber: string;
  password: string;
};

export type CreateHandlerRequest = {
  name: string;
  email: string;
  phoneNumber: string;
  areaName: string;
  streetName: string;
  houseNumber: string;
  password: string;
};

// API Functions
const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const token = localStorage.getItem("auth_token");
  
  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Request failed");
  }

  return response.json();
};

// Handler API Hooks
export const useGetMyDeliveryPersonnel = () => {
  return useQuery({
    queryKey: ["handler", "delivery-personnel"],
    queryFn: () => fetchWithAuth("/api/handler/my-delivery-personnel"),
  });
};

export const useGetHandlerAnalytics = (period: string = "week") => {
  return useQuery({
    queryKey: ["handler", "analytics", period],
    queryFn: () => fetchWithAuth(`/api/handler/analytics?period=${period}`),
  });
};

export const useCreateDeliveryPersonnel = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateDeliveryPersonnelRequest) =>
      fetchWithAuth("/api/handler/create-delivery-personnel", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["handler", "delivery-personnel"] });
      toast.success("Delivery personnel created successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

// Super Admin API Hooks
export const useGetAllHandlers = () => {
  return useQuery({
    queryKey: ["admin", "handlers"],
    queryFn: () => fetchWithAuth("/api/handler/all"),
  });
};

export const useCreateHandler = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateHandlerRequest) =>
      fetchWithAuth("/api/handler/create", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "handlers"] });
      toast.success("Handler created successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useGetHandlerDeliveryPersonnel = (handlerId: string) => {
  return useQuery({
    queryKey: ["admin", "handler", handlerId, "delivery-personnel"],
    queryFn: () => fetchWithAuth(`/api/handler/${handlerId}/delivery-personnel`),
    enabled: !!handlerId,
  });
};
