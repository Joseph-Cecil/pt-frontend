import { useQuery } from "react-query";
import { apiFetch } from "./apiFetch";

export type ShopPayoutLine = {
  orderId: string;
  trackingHint?: string;
  itemsGhs: number;
  commissionGhs: number;
  netGhs: number;
  deliveredAt?: string;
};

export type ShopPayout = {
  _id: string;
  weekStart: string;
  weekEnd: string;
  grossSalesGhs: number;
  commissionPct: number;
  commissionGhs: number;
  amountDue: number;
  ordersCount: number;
  lines: ShopPayoutLine[];
  momoPayout?: { network?: string; number?: string; accountName?: string };
  momoRef?: string;
  isPaid: boolean;
  paidAt?: string;
};

export const useMyShopPayouts = () => {
  const { data, isLoading, error, refetch } = useQuery(
    "fetchMyShopPayouts",
    async () => {
      const res = await apiFetch("/api/my/payouts");
      if (!res.ok) throw new Error("Failed to load payouts");
      return res.json() as Promise<{
        commissionPct: number;
        momoPayout?: ShopPayout["momoPayout"];
        payouts: ShopPayout[];
      }>;
    }
  );
  return { data, isLoading, error, refetch };
};
