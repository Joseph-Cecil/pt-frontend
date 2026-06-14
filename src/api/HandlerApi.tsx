import { useQuery, useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";
import { apiFetch } from "./apiFetch";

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

const authFetch = async (path: string, init: RequestInit = {}) => {
  const res = await apiFetch(path, init);
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.message || "Request failed");
  }
  return res.json();
};

export const useGetMyDeliveryPersonnel = () =>
  useQuery({
    queryKey: ["handler", "delivery-personnel"],
    queryFn: () => authFetch("/api/handler/my-delivery-personnel"),
  });

export const useGetHandlerAnalytics = (period: string = "week") =>
  useQuery({
    queryKey: ["handler", "analytics", period],
    queryFn: () => authFetch(`/api/handler/analytics?period=${period}`),
  });

export const useCreateDeliveryPersonnel = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateDeliveryPersonnelRequest) =>
      authFetch("/api/handler/create-delivery-personnel", {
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

export const useGetAllHandlers = () =>
  useQuery({
    queryKey: ["admin", "handlers"],
    queryFn: () => authFetch("/api/handler/all"),
  });

export const useCreateHandler = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateHandlerRequest) =>
      authFetch("/api/handler/create", {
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

export const useGetHandlerDeliveryPersonnel = (handlerId: string) =>
  useQuery({
    queryKey: ["admin", "handler", handlerId, "delivery-personnel"],
    queryFn: () => authFetch(`/api/handler/${handlerId}/delivery-personnel`),
    enabled: !!handlerId,
  });
