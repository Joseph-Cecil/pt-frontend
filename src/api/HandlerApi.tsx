import { useQuery, useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";
import { apiFetch } from "./apiFetch";
import { LIVE_POLL_MS, livePollInterval } from "@/utils/livePoll";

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
  totalGasOrders?: number;
  totalWellnessOrders?: number;
  totalMobileMoneyRequests: number;
  totalDeliveryPersonnelEarnings: number;
  /** Ago platform residual share — NOT handler pay (legacy field name). */
  handlerEarnings: number;
  platformShareGhs?: number;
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
  gasOrdersCount?: number;
  wellnessOrdersCount?: number;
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

export type HandlerPayRow = {
  _id: string;
  weekStart: string;
  weekEnd: string;
  ridersCount: number;
  jobsCount: number;
  teamPlatformShareGhs: number;
  sharePct: number;
  amountDue: number;
  isPaid: boolean;
  paidAt: string | null;
};

export const useMyHandlerPay = () =>
  useQuery({
    queryKey: ["handler", "my-pay"],
    queryFn: () => authFetch("/api/handler/my-pay") as Promise<{ payouts: HandlerPayRow[] }>,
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

export const useGetAllHandlers = (enabled = true) =>
  useQuery({
    queryKey: ["admin", "handlers"],
    queryFn: () => authFetch("/api/handler/all"),
    enabled,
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

/**
 * Delivery riders with no handler yet.
 *
 * Riders created before `handlerId` existed on the user schema have no link —
 * Mongoose discarded it silently and it cannot be recovered from the data, so
 * they have to be re-assigned by hand.
 */
export const useGetUnassignedPersonnel = () =>
  useQuery({
    queryKey: ["admin", "unassigned-personnel"],
    queryFn: () => authFetch("/api/handler/unassigned-personnel"),
  });

export const useAssignPersonnelToHandler = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ personnelId, handlerId }: { personnelId: string; handlerId: string | null }) =>
      authFetch(`/api/handler/personnel/${personnelId}/handler`, {
        method: "PATCH",
        body: JSON.stringify({ handlerId }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "unassigned-personnel"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "handlers"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "handler"] });
      toast.success("Rider assigned");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useHandlerOpsBoard = (handlerId?: string) =>
  useQuery({
    queryKey: ["handler", "ops", handlerId || ""],
    queryFn: () => {
      const q = handlerId ? `?handlerId=${encodeURIComponent(handlerId)}` : "";
      return authFetch(`/api/handler/ops${q}`);
    },
    refetchInterval: () => livePollInterval(LIVE_POLL_MS.handler),
  });

export const useAssignJob = () => {
  const queryClient = useQueryClient();
  return useMutation(
    (body: { kind: string; orderId: string; riderId: string; handlerId?: string }) =>
      authFetch("/api/handler/assign-job", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["handler", "ops"] });
        toast.success("Assigned");
      },
      onError: (error: Error) => {
        toast.error(error.message);
      },
    }
  );
};

export const useHandlerRemittances = (date?: string, enabled = true) =>
  useQuery({
    queryKey: ["handler", "remittances", date || "today"],
    queryFn: () =>
      authFetch(`/api/handler/remittances${date ? `?date=${date}` : ""}`),
    enabled,
  });

export const useConfirmRemittance = () => {
  const queryClient = useQueryClient();
  return useMutation(
    (body: {
      remittanceId: string;
      confirm: boolean;
      disputeReason?: string;
    }) =>
      authFetch(`/api/handler/remittances/${body.remittanceId}/confirm`, {
        method: "POST",
        body: JSON.stringify({
          confirm: body.confirm,
          disputeReason: body.disputeReason,
        }),
      }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["handler", "remittances"] });
        toast.success("Updated");
      },
      onError: (error: Error) => {
        toast.error(error.message);
      },
    }
  );
};

export const useAdminHandlerMoney = (date?: string) =>
  useQuery({
    queryKey: ["admin", "handler-money", date || "today"],
    queryFn: () =>
      authFetch(`/api/handler/admin/money${date ? `?date=${date}` : ""}`),
  });

export const useAdminClearRemittance = () => {
  const queryClient = useQueryClient();
  return useMutation(
    (remittanceId: string) =>
      authFetch(`/api/handler/admin/remittances/${remittanceId}/clear`, {
        method: "POST",
        body: "{}",
      }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["admin", "handler-money"] });
        toast.success("Cleared");
      },
      onError: (error: Error) => {
        toast.error(error.message);
      },
    }
  );
};
