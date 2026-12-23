import { useQuery, useMutation, useQueryClient } from "react-query";
import { apiFetch } from "./apiFetch";

const BASE = (import.meta.env.VITE_API_BASE_URL as string) || "http://localhost:4000";

export interface Advert {
  _id: string;
  /** Already resolved by the API: festive artwork or the uploaded image. */
  imageUrl: string;
  imageAlt?: string;
  /** Admin only: the upload stored behind a festive theme, if any. */
  uploadedImageUrl?: string | null;
  festiveTheme?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  title?: string;
  redirectLink?: string;
  order: number;
  isActive: boolean;
}

export interface BannerConfig {
  isBannerEnabled: boolean;
  adverts: Advert[];
}

export interface FestiveTheme {
  id: string;
  label: string;
  imagePath: string;
  altText: string;
}

/** Built-in festive banners. The list lives in the backend registry. */
export const useFestiveThemes = () =>
  useQuery(
    ["festiveThemes"],
    async (): Promise<FestiveTheme[]> => {
      const res = await fetch(`${BASE}/api/config/festive-themes`);
      if (!res.ok) throw new Error("Unable to load festive banners");
      return (await res.json()).themes || [];
    },
    { staleTime: 60 * 60 * 1000 }
  );

export const fetchPublicBannerConfig = async (): Promise<BannerConfig> => {
  const response = await fetch(`${BASE}/api/config/banner`);
  if (!response.ok) throw new Error("Unable to load banner configuration");
  return response.json();
};

export const usePublicBannerConfig = () =>
  useQuery(["publicBannerConfig"], fetchPublicBannerConfig, {
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
  });

export const useAdminBannerConfig = () =>
  useQuery(["adminBannerConfig"], async (): Promise<BannerConfig> => {
    const res = await apiFetch("/api/admin/banner");
    if (!res.ok) throw new Error("Failed to load banner settings");
    return res.json();
  });

export const useToggleBanner = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (enabled: boolean) => {
      const res = await apiFetch("/api/admin/banner/toggle", {
        method: "POST",
        body: JSON.stringify({ enabled }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to update banner setting");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["adminBannerConfig"]);
      queryClient.invalidateQueries(["publicBannerConfig"]);
    },
  });
};

/** Festive theme and yyyy-mm-dd run dates. On update, "" clears the value. */
type AdvertScheduleFields = {
  festiveTheme?: string;
  startsAt?: string;
  endsAt?: string;
};

type CreateAdvertPayload = AdvertScheduleFields & {
  /** Required unless festiveTheme is set. */
  imageFile?: File;
  title?: string;
  redirectLink?: string;
  order?: number;
  isActive?: boolean;
};

export const useCreateAdvert = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateAdvertPayload) => {
      const formData = new FormData();
      if (payload.imageFile) formData.append("imageFile", payload.imageFile);
      if (payload.festiveTheme) formData.append("festiveTheme", payload.festiveTheme);
      if (payload.startsAt) formData.append("startsAt", payload.startsAt);
      if (payload.endsAt) formData.append("endsAt", payload.endsAt);
      if (payload.title) formData.append("title", payload.title);
      if (payload.redirectLink) formData.append("redirectLink", payload.redirectLink);
      if (payload.order !== undefined) formData.append("order", payload.order.toString());
      if (payload.isActive !== undefined) formData.append("isActive", payload.isActive.toString());

      const res = await apiFetch("/api/admin/banner", { method: "POST", body: formData });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to create advert");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["adminBannerConfig"]);
      queryClient.invalidateQueries(["publicBannerConfig"]);
    },
  });
};

type UpdateAdvertPayload = AdvertScheduleFields & {
  id: string;
  imageFile?: File;
  title?: string;
  redirectLink?: string;
  order?: number;
  isActive?: boolean;
};

export const useUpdateAdvert = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: UpdateAdvertPayload) => {
      const formData = new FormData();
      if (payload.imageFile) formData.append("imageFile", payload.imageFile);
      if (payload.festiveTheme !== undefined) formData.append("festiveTheme", payload.festiveTheme);
      if (payload.startsAt !== undefined) formData.append("startsAt", payload.startsAt);
      if (payload.endsAt !== undefined) formData.append("endsAt", payload.endsAt);
      if (payload.title !== undefined) formData.append("title", payload.title);
      if (payload.redirectLink !== undefined) formData.append("redirectLink", payload.redirectLink);
      if (payload.order !== undefined) formData.append("order", payload.order.toString());
      if (payload.isActive !== undefined) formData.append("isActive", payload.isActive.toString());

      const res = await apiFetch(`/api/admin/banner/${id}`, { method: "PUT", body: formData });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to update advert");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["adminBannerConfig"]);
      queryClient.invalidateQueries(["publicBannerConfig"]);
    },
  });
};

export const useDeleteAdvert = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiFetch(`/api/admin/banner/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to delete advert");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["adminBannerConfig"]);
      queryClient.invalidateQueries(["publicBannerConfig"]);
    },
  });
};
