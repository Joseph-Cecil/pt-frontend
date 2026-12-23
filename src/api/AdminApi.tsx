import { useQuery, useMutation, useQueryClient } from "react-query";
import { apiFetch } from "./apiFetch";
import { liveQuery } from "@/utils/livePoll";

const EMPTY_ORDERS: never[] = [];
const EMPTY_SHOPS: never[] = [];

/**
 * Admin order list.
 *
 * The endpoint returns one page of orders but computes metrics across the whole
 * collection, so dashboard totals stay accurate while the payload stays bounded
 * — it used to return every order ever placed on a single request.
 */
export const useGetAllOrders = (page: number = 1, limit: number = 50) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["allOrders", page, limit],
    queryFn: async () => {
      const res = await apiFetch(`/api/admin-order/orders?page=${page}&limit=${limit}`);
      if (!res.ok) throw new Error("Failed to fetch all orders");
      return res.json();
    },
    keepPreviousData: true,
  });
  return {
    orders: data?.orders ?? EMPTY_ORDERS,
    metrics: data?.metrics ?? { totalCollected: 0 },
    pagination: data?.pagination ?? { total: 0, page: 1, pages: 1, limit },
    isLoading,
    error,
  };
};

export const useGetOrder = () => {
  const { data: order, isLoading, error } = useQuery(
    ["order"],
    async () => {
      const res = await apiFetch("/api/admin-order/orders/");
      if (!res.ok) throw new Error("Failed to fetch order");
      return res.json();
    },
    { enabled: false }
  );
  return { order, isLoading, error };
};

export const useAdminUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: updateOrderStatus, isLoading } = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      const res = await apiFetch(`/api/admin-order/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new Error(body?.message || "Failed to update order status");
      return body;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allOrders"] });
    },
  });
  return { updateOrderStatus, isLoading };
};

export const useAdminCancelOrder = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: cancelOrder, isLoading } = useMutation({
    mutationFn: async ({ orderId, reason }: { orderId: string; reason: string }) => {
      const res = await apiFetch(`/api/order/${orderId}/cancel`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new Error(body?.message || "Failed to cancel order");
      return body as { quote?: { refundGhs?: number } };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allOrders"] });
    },
  });
  return { cancelOrder, isLoading };
};

export const useGetAllShops = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["allShops"],
    queryFn: async () => {
      const res = await apiFetch("/api/restaurant/all?limit=200");
      if (!res.ok) throw new Error("Failed to fetch shops");
      return res.json();
    },
  });
  // The endpoint is paginated now; `data` used to be a bare array.
  return {
    shops: data?.shops ?? EMPTY_SHOPS,
    pagination: data?.pagination,
    isLoading,
    error,
  };
};

export const useVerifyShop = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: verifyShop, isLoading } = useMutation({
    mutationFn: async ({ restaurantId, verified }: { restaurantId: string; verified: boolean }) => {
      const res = await apiFetch(`/api/admin-order/restaurants/${restaurantId}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ verified }),
      });
      if (!res.ok) throw new Error("Failed to verify shop");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allShops"] });
    },
  });
  return { verifyShop, isLoading };
};

export const useDisableShop = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: disableShop, isLoading } = useMutation({
    mutationFn: async ({ restaurantId, disabled }: { restaurantId: string; disabled: boolean }) => {
      const res = await apiFetch(`/api/admin-order/restaurants/${restaurantId}/disable`, {
        method: "PATCH",
        body: JSON.stringify({ disabled }),
      });
      if (!res.ok) throw new Error("Failed to update shop status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allShops"] });
    },
  });
  return { disableShop, isLoading };
};

export const useGetAllMobileMoneyRequests = () =>
  useQuery(["mobileMoneyAll"], async () => {
    const res = await apiFetch("/api/mobile-money/all?limit=200");
    if (!res.ok) throw new Error("Failed to fetch mobile money requests");
    const body = await res.json();
    // Paginated response; callers still expect the array.
    return body?.requests ?? [];
  });

export const useReassignMobileMoney = () => {
  const reassign = async ({ requestId, deliveryPersonnelId }: { requestId: string; deliveryPersonnelId: string }) => {
    const res = await apiFetch("/api/mobile-money/reassign", {
      method: "POST",
      body: JSON.stringify({ requestId, deliveryPersonnelId }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.message || "Failed to reassign request");
    }
    return res.json();
  };
  return { reassign };
};

export const useUpdateMobileMoneyStatus = () => {
  const updateStatus = async ({ requestId, status }: { requestId: string; status: string }) => {
    const res = await apiFetch("/api/mobile-money/status", {
      method: "POST",
      body: JSON.stringify({ requestId, status }),
    });
    if (!res.ok) throw new Error("Failed to update status");
    return res.json();
  };
  return { updateStatus };
};

export const useAgentFloats = () =>
  useQuery(["agentFloats"], async () => {
    const res = await apiFetch("/api/mobile-money/floats");
    if (!res.ok) throw new Error("Failed to fetch agent floats");
    return res.json();
  });

export const useTopUpAgentFloat = () => {
  const queryClient = useQueryClient();
  const topUp = async ({ agentId, amountGhs, note }: { agentId: string; amountGhs: number; note?: string }) => {
    const res = await apiFetch(`/api/mobile-money/floats/${agentId}/topup`, {
      method: "POST",
      body: JSON.stringify({ amountGhs, note }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.message || "Top-up failed");
    }
    await queryClient.invalidateQueries(["agentFloats"]);
    return res.json();
  };
  return { topUp };
};

export const useGetSettings = () =>
  useQuery(["adminSettings"], async () => {
    const res = await apiFetch("/api/admin-order/settings");
    if (!res.ok) throw new Error("Failed to fetch settings");
    return res.json();
  });

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();
  const update = async (payload: {
    deliveryFeePercentage?: number;
    serviceFeePercentage?: number;
    effectiveFrom?: string;
    defaultDeliveryFee?: number;
    defaultServiceFeePercent?: number;
    mobileMoneyFeeSharePercentage?: number;
    weeklyShopFeeGhs?: number;
    binPlatformFeePercentage?: number;
    handlerSharePercentage?: number;
    gasDeliveryFeeGhs?: number;
    wellnessDeliveryFeeGhs?: number;
    staticDeliveryFeeGhs?: number;
    staticShoppingFeeGhs?: number;
    binBookingFeeGhs?: number | null;
    momoFeePct?: number;
    momoFeeFloorGhs?: number;
    momoFeeCapGhs?: number;
    crossAreaFeesGhs?: Record<string, number>;
    referralFirstOrderDeliveryDiscountPct?: number;
    gasCylinderPricesGhs?: Array<{ size: string; fullPriceGhs: number }>;
  }) => {
    const res = await apiFetch("/api/admin-order/settings", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to update settings");
    const data = await res.json();
    await queryClient.invalidateQueries(["adminSettings"]);
    await queryClient.invalidateQueries(["adminPayouts"]);
    await queryClient.invalidateQueries(["adminFinance"]);
    await queryClient.invalidateQueries(["adminOverview"]);
    await queryClient.invalidateQueries(["deliveryConfig"]);
    return data;
  };
  return { update };
};

export const useGetPayouts = (params?: { weekStart?: string; weekEnd?: string }) => {
  const search = params ? `?${new URLSearchParams(params as any).toString()}` : "";
  return useQuery(["adminPayouts", search], async () => {
    const res = await apiFetch(`/api/admin-order/payouts${search}`);
    if (!res.ok) throw new Error("Failed to fetch payouts");
    return res.json();
  });
};

export const useTogglePayoutPaid = () => {
  const queryClient = useQueryClient();
  const toggle = async (payoutId: string) => {
    const res = await apiFetch(`/api/admin-order/payouts/${payoutId}/toggle-paid`, {
      method: "PATCH",
    });
    if (!res.ok) throw new Error("Failed to toggle paid");
    const data = await res.json();
    await queryClient.invalidateQueries(["adminPayouts"]);
    await queryClient.invalidateQueries(["adminFinance"]);
    await queryClient.invalidateQueries(["deliveryOrders"]);
    return data;
  };
  return { toggle };
};

export const useGetAdminAnalytics = () =>
  useQuery(["adminAnalytics"], async () => {
    const res = await apiFetch("/api/admin-order/analytics");
    if (!res.ok) throw new Error("Failed to fetch analytics");
    return res.json();
  });

export const useAdminProducts = () =>
  useQuery(["adminProducts"], async () => {
    const res = await apiFetch("/api/products?includeInactive=true");
    if (!res.ok) {
      const message = (await res.json().catch(() => ({}))).message || "Failed to fetch products";
      throw new Error(message);
    }
    return res.json();
  });

type CreateProductPayload = {
  name: string;
  brand?: string;
  price: number;
  category: string;
  description?: string;
  tags?: string[];
  isActive?: boolean;
  imageBase64?: string | null;
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateProductPayload) => {
      const res = await apiFetch("/api/products", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to create product");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminProducts"] });
    },
  });
};

export const useAdminOverview = () =>
  useQuery(["adminOverview"], async () => {
    const res = await apiFetch("/api/admin-order/overview");
    if (!res.ok) throw new Error("Failed to fetch overview");
    return res.json();
  });

export type FinancePeriod = "week" | "month" | "year";

export const useAdminFinance = (period: FinancePeriod = "week", offset = 0) =>
  useQuery(
    ["adminFinance", period, offset],
    async () => {
      const q = new URLSearchParams({
        period,
        offset: String(offset),
      });
      const res = await apiFetch(`/api/admin-order/finance?${q}`);
      if (!res.ok) throw new Error("Failed to fetch finance");
      return res.json();
    },
    { keepPreviousData: true }
  );

export type LedgerKind = "shopFee" | "binFee" | "handlerPay";

const LEDGER_PATHS: Record<LedgerKind, string> = {
  shopFee: "shop-fees",
  binFee: "bin-fees",
  handlerPay: "handler-payouts",
};

export const useToggleLedgerPaid = () => {
  const qc = useQueryClient();
  const toggle = async (kind: LedgerKind, id: string) => {
    const res = await apiFetch(
      `/api/admin-order/${LEDGER_PATHS[kind]}/${id}/toggle-paid`,
      { method: "PATCH" }
    );
    if (!res.ok) throw new Error("Failed to update");
    await qc.invalidateQueries(["adminFinance"]);
    return res.json();
  };
  return { toggle };
};

export const useChargeShopFeesWeek = () => {
  const qc = useQueryClient();
  const charge = async (weekStart: string) => {
    const res = await apiFetch("/api/admin-order/shop-fees/charge-week", {
      method: "POST",
      body: JSON.stringify({ weekStart }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message || "Failed to charge shelf fees");
    await qc.invalidateQueries(["adminFinance"]);
    return data as { shops: number; amountGhs: number };
  };
  return { charge };
};

export const useAdminShopPayouts = () =>
  useQuery(["adminShopPayouts"], async () => {
    const res = await apiFetch("/api/admin-order/shop-payouts");
    if (!res.ok) throw new Error("Failed to fetch shop payouts");
    return res.json();
  });

export const useToggleShopPayoutPaid = () => {
  const qc = useQueryClient();
  return useMutation(
    async ({ payoutId, momoRef }: { payoutId: string; momoRef?: string }) => {
      const res = await apiFetch(`/api/admin-order/shop-payouts/${payoutId}/toggle-paid`, {
        method: "PATCH",
        body: JSON.stringify({ momoRef }),
      });
      if (!res.ok) throw new Error("Failed to toggle shop payout");
      return res.json();
    },
    { onSuccess: () => qc.invalidateQueries(["adminShopPayouts"]) }
  );
};

export const useApproveMondayPayouts = () => {
  const qc = useQueryClient();
  return useMutation(
    async () => {
      const res = await apiFetch("/api/admin-order/payouts/approve-monday", {
        method: "POST",
        body: "{}",
      });
      if (!res.ok) throw new Error("Failed to approve Monday payouts");
      return res.json();
    },
    {
      onSuccess: () => {
        qc.invalidateQueries(["adminShopPayouts"]);
        qc.invalidateQueries(["adminPayouts"]);
      },
    }
  );
};

export const useProductsQa = () =>
  useQuery(["productsQa"], async () => {
    const res = await apiFetch("/api/admin-order/products-qa");
    if (!res.ok) throw new Error("Failed to fetch product QA");
    return res.json();
  });

export const useRiderApplications = () =>
  useQuery(["riderApplications"], async () => {
    const res = await apiFetch("/api/admin-order/rider-applications");
    if (!res.ok) throw new Error("Failed to fetch applications");
    return res.json();
  });

export const usePatchRiderOnboarding = () => {
  const qc = useQueryClient();
  return useMutation(
    async ({ userId, onboardingStatus }: { userId: string; onboardingStatus: string }) => {
      const res = await apiFetch(`/api/admin-order/riders/${userId}/onboarding`, {
        method: "PATCH",
        body: JSON.stringify({ onboardingStatus }),
      });
      if (!res.ok) throw new Error("Failed to update rider");
      return res.json();
    },
    { onSuccess: () => qc.invalidateQueries(["riderApplications"]) }
  );
};

export const useAdminAds = () =>
  useQuery(["adminAds"], async () => {
    const res = await apiFetch("/api/admin/ads");
    if (!res.ok) throw new Error("Failed to fetch ads");
    return res.json();
  });

export const usePatchAdminAd = () => {
  const qc = useQueryClient();
  return useMutation(
    async ({ id, body }: { id: string; body: Record<string, unknown> }) => {
      const res = await apiFetch(`/api/admin/ads/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Failed to update advert");
      return res.json();
    },
    { onSuccess: () => qc.invalidateQueries(["adminAds"]) }
  );
};

export type WhatsAppOutboundStatus = "queued" | "sent" | "failed" | "skipped";

export type WhatsAppOutboundRow = {
  _id: string;
  toE164: string;
  messageType: "template" | "text";
  templateName: string;
  bodyParams?: string[];
  previewText?: string;
  relatedOrderId?: string | null;
  relatedKind?: string;
  status: WhatsAppOutboundStatus;
  metaMessageId?: string | null;
  error?: string | null;
  attempts?: number;
  sentAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export const useAdminWhatsAppOutbound = (
  status: WhatsAppOutboundStatus | "all" = "all",
  page = 1,
  limit = 40
) =>
  useQuery(
    ["adminWhatsAppOutbound", status, page, limit],
    async () => {
      const q = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (status !== "all") q.set("status", status);
      const res = await apiFetch(`/api/admin-order/whatsapp/outbound?${q}`);
      if (!res.ok) throw new Error("Failed to fetch WhatsApp queue");
      return res.json() as Promise<{
        rows: WhatsAppOutboundRow[];
        total: number;
        page: number;
        limit: number;
        byStatus: Record<WhatsAppOutboundStatus, number>;
        live: boolean;
        templatesLiveFlag: boolean;
        hasCredentials: boolean;
      }>;
    },
    { keepPreviousData: true, ...liveQuery(30_000) }
  );

export const useRetryWhatsAppOutbound = () => {
  const qc = useQueryClient();
  return useMutation(
    async (id: string) => {
      const res = await apiFetch(`/api/admin-order/whatsapp/outbound/${id}/retry`, {
        method: "POST",
        body: "{}",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || "Retry failed");
      }
      return res.json() as Promise<WhatsAppOutboundRow>;
    },
    { onSuccess: () => qc.invalidateQueries(["adminWhatsAppOutbound"]) }
  );
};

export const useFlushWhatsAppQueue = () => {
  const qc = useQueryClient();
  return useMutation(
    async (limit?: number | void) => {
      const res = await apiFetch("/api/admin-order/whatsapp/flush", {
        method: "POST",
        body: JSON.stringify({ limit: typeof limit === "number" ? limit : 40 }),
      });
      if (!res.ok) throw new Error("Flush failed");
      return res.json() as Promise<{
        sent: number;
        skipped: number;
        failed: number;
        checked: number;
      }>;
    },
    { onSuccess: () => qc.invalidateQueries(["adminWhatsAppOutbound"]) }
  );
};
