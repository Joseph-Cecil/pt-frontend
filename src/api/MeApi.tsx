import { apiFetch } from "./apiFetch";
import { useMutation, useQuery, useQueryClient } from "react-query";
import { useAuth } from "@/auth/AuthProvider";

export type SavedAddress = {
  _id: string;
  label: string;
  areaId?: string | null;
  areaName: string;
  streetName: string;
  houseNumber: string;
  landmark?: string;
  riderNote?: string;
  isDefault?: boolean;
};

export const useAddresses = () => {
  const { token } = useAuth();
  return useQuery(
    ["myAddresses"],
    async () => {
      const res = await apiFetch("/api/me/addresses");
      if (!res.ok) throw new Error("Failed to load places");
      return res.json() as Promise<SavedAddress[]>;
    },
    { enabled: !!token }
  );
};

export const useSaveAddress = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Omit<SavedAddress, "_id"> & { _id?: string }) => {
      const { _id, ...body } = payload;
      const res = await apiFetch(_id ? `/api/me/addresses/${_id}` : "/api/me/addresses", {
        method: _id ? "PATCH" : "POST",
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || "Could not save place");
      }
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries(["myAddresses"]),
  });
};

export const useDeleteAddress = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiFetch(`/api/me/addresses/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Could not delete place");
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries(["myAddresses"]),
  });
};

export const useReferralStats = () => {
  const { token } = useAuth();
  return useQuery(
    ["referralStats"],
    async () => {
      const res = await apiFetch("/api/me/referral");
      if (!res.ok) throw new Error("Failed to load referral");
      return res.json() as Promise<{
        referralCode: string | null;
        friendsJoined: number;
        qualifiedReferrals: number;
        freeDeliveriesEarned: number;
        towardNextFreeDelivery: number;
        referralsNeeded: number;
        refereeFirstOrderDiscountPct: number;
        earnedGhs: number;
      }>;
    },
    { enabled: !!token }
  );
};
