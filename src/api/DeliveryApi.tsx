import { useMutation, useQuery, useQueryClient } from "react-query";
import { useAuth } from "@/auth/AuthProvider";
import { apiFetch } from "./apiFetch";
import apiClient from "@/lib/apiClient";
import { LIVE_POLL_MS, livePollInterval } from "@/utils/livePoll";

export const useRiderMe = () => {
  const { isAuthenticated } = useAuth();
  return useQuery(
    ["riderMe"],
    async () => {
      const res = await apiFetch("/api/delivery/me");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    { enabled: isAuthenticated }
  );
};

export const useSetOnline = () => {
  const qc = useQueryClient();
  return useMutation(
    async (online: boolean) => {
      const res = await apiFetch("/api/delivery/online", {
        method: "PATCH",
        body: JSON.stringify({ online }),
      });
      if (!res.ok) throw new Error("Could not update online");
      return res.json();
    },
    { onSuccess: () => qc.invalidateQueries(["riderMe"]) }
  );
};

export const useRiderInbox = () => {
  const { isAuthenticated } = useAuth();
  return useQuery(
    ["riderInbox"],
    async () => {
      const res = await apiFetch("/api/delivery/inbox");
      if (!res.ok) throw new Error("Failed");
      return res.json() as Promise<{ jobs: any[] }>;
    },
    { enabled: isAuthenticated, refetchInterval: () => livePollInterval(LIVE_POLL_MS.rider) }
  );
};

export const useAvailableJobs = (online: boolean) => {
  const { isAuthenticated } = useAuth();
  return useQuery(
    ["riderAvailable", online],
    async () => {
      const res = await apiFetch("/api/delivery/available");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    { enabled: isAuthenticated && online, refetchInterval: () => livePollInterval(LIVE_POLL_MS.rider) }
  );
};

export const useTodayEarnings = () => {
  const { isAuthenticated } = useAuth();
  return useQuery(
    ["riderToday"],
    async () => {
      const res = await apiFetch("/api/delivery/today");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    { enabled: isAuthenticated }
  );
};

export type RiderRemittance = {
  _id: string;
  dateKey: string;
  expectedCollectedGhs: number;
  expectedRemitGhs: number;
  /** Legacy field — 0 under remit-all (fees+tips pay Monday, not kept in cash). */
  riderKeepGhs: number;
  mondayDueGhs?: number;
  tipsGhs: number;
  feeShareGhs: number;
  declaredRemitGhs: number | null;
  varianceGhs: number;
  jobCount: number;
  status: string;
  note?: string;
  breakdown?: Record<string, number>;
};

export const useMyRemittance = (date?: string) => {
  const { isAuthenticated } = useAuth();
  return useQuery(
    ["riderRemittance", date || "today"],
    async () => {
      const q = date ? `?date=${date}` : "";
      const res = await apiFetch(`/api/delivery/remittance${q}`);
      if (!res.ok) throw new Error("Failed to load remittance");
      return res.json() as Promise<RiderRemittance>;
    },
    { enabled: isAuthenticated }
  );
};

export const useSubmitRemittance = () => {
  const qc = useQueryClient();
  return useMutation(
    async (body: { declaredRemitGhs: number; note?: string; date?: string }) => {
      const res = await apiFetch("/api/delivery/remittance", {
        method: "POST",
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Submit failed");
      }
      return res.json() as Promise<RiderRemittance>;
    },
    {
      onSuccess: () => {
        qc.invalidateQueries(["riderRemittance"]);
      },
    }
  );
};

export const useGetDeliveryOrders = () => {
  const { isAuthenticated } = useAuth();
  const { data: orders, isLoading, error } = useQuery({
    queryKey: ["deliveryOrders"],
    queryFn: () => apiClient.get("/api/delivery/orders"),
    enabled: isAuthenticated,
  });
  return { orders, isLoading, error };
};

export const useAssignOrder = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: assignOrder, isLoading } = useMutation({
    mutationFn: async (orderId: string) =>
      apiClient.post(`/api/delivery/orders/${orderId}/assign`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deliveryOrders"] });
      queryClient.invalidateQueries({ queryKey: ["riderInbox"] });
      queryClient.invalidateQueries({ queryKey: ["riderAvailable"] });
    },
  });
  return { assignOrder, isLoading };
};

export const useClaimServiceOrder = () => {
  const qc = useQueryClient();
  return useMutation(
    async ({ type, orderId }: { type: "gas" | "wellness"; orderId: string }) => {
      const res = await apiFetch(`/api/delivery/service/${type}/${orderId}/claim`, {
        method: "POST",
        body: "{}",
      });
      if (!res.ok) {
        const b = await res.json().catch(() => null);
        throw new Error(b?.message || "Claim failed");
      }
      return res.json();
    },
    {
      onSuccess: () => {
        qc.invalidateQueries(["riderInbox"]);
        qc.invalidateQueries(["riderAvailable"]);
      },
    }
  );
};

export const useUpdateDeliveryOrderStatus = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: updateOrderStatus, isLoading } = useMutation({
    mutationFn: async ({
      orderId,
      status,
      paidAmount,
    }: {
      orderId: string;
      status: string;
      paidAmount?: number;
    }) =>
      apiClient.patch(`/api/delivery/orders/${orderId}/status`, { status, paidAmount }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deliveryOrders"] });
      queryClient.invalidateQueries({ queryKey: ["riderInbox"] });
    },
  });
  return { updateOrderStatus, isLoading };
};

export const useUpdateServiceStatus = () => {
  const qc = useQueryClient();
  return useMutation(
    async ({
      type,
      orderId,
      status,
    }: {
      type: "gas" | "wellness";
      orderId: string;
      status: string;
    }) => {
      const res = await apiFetch(`/api/delivery/service/${type}/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Update failed");
      return res.json();
    },
    { onSuccess: () => qc.invalidateQueries(["riderInbox"]) }
  );
};

export const useGetAssignedMobileMoney = () => {
  const { isAuthenticated } = useAuth();
  return useQuery(
    ["assignedMobileMoney"],
    async () => apiClient.get("/api/mobile-money/assigned"),
    { enabled: isAuthenticated }
  );
};

export const useUpdateAssignedMobileMoneyStatus = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: updateStatus, isLoading } = useMutation(
    async ({ requestId, status }: { requestId: string; status: string }) =>
      apiClient.post("/api/mobile-money/status", { requestId, status }),
    { onSuccess: () => queryClient.invalidateQueries(["assignedMobileMoney"]) }
  );
  return { updateStatus, isLoading };
};

export const useGetMyWeeklyPayout = () => {
  const { isAuthenticated } = useAuth();
  return useQuery(
    ["myWeeklyPayout"],
    async () => apiClient.get("/api/delivery/payout/weekly"),
    { enabled: isAuthenticated }
  );
};

export const useSaveOnboarding = () => {
  const qc = useQueryClient();
  return useMutation(
    async (body: Record<string, unknown>) => {
      const res = await apiFetch("/api/delivery/onboarding", {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Could not save");
      return res.json();
    },
    { onSuccess: () => qc.invalidateQueries(["riderMe"]) }
  );
};
