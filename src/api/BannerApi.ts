import { useQuery, useMutation, useQueryClient } from "react-query";
import { useAuth } from "@/auth/AuthProvider";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

export interface Advert {
  _id: string;
  imageUrl: string;
  title?: string;
  redirectLink?: string;
  order: number;
  isActive: boolean;
}

export interface BannerConfig {
  isBannerEnabled: boolean;
  adverts: Advert[];
}

export const fetchPublicBannerConfig = async (): Promise<BannerConfig> => {
  const response = await fetch(`${API_BASE_URL}/api/config/banner`);
  if (!response.ok) {
    throw new Error("Unable to load banner configuration");
  }
  return response.json();
};

export const usePublicBannerConfig = () =>
  useQuery(["publicBannerConfig"], fetchPublicBannerConfig, {
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
  });

export const useAdminBannerConfig = () => {
  const { token } = useAuth();

  return useQuery(
    ["adminBannerConfig"],
    async (): Promise<BannerConfig> => {
      const response = await fetch(`${API_BASE_URL}/api/admin/banner`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to load banner settings");
      }

      return response.json();
    },
    {
      enabled: !!token,
    }
  );
};

export const useToggleBanner = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (enabled: boolean) => {
      const response = await fetch(`${API_BASE_URL}/api/admin/banner/toggle`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ enabled }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Failed to update banner setting");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["adminBannerConfig"]);
      queryClient.invalidateQueries(["publicBannerConfig"]);
    },
  });
};

type CreateAdvertPayload = {
  title?: string;
  redirectLink?: string;
  order?: number;
  isActive?: boolean;
  imageBase64?: string | null;
  imageUrl?: string;
};

export const useCreateAdvert = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateAdvertPayload) => {
      const response = await fetch(`${API_BASE_URL}/api/admin/banner`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Failed to create advert");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["adminBannerConfig"]);
      queryClient.invalidateQueries(["publicBannerConfig"]);
    },
  });
};

export const useDeleteAdvert = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/api/admin/banner/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Failed to delete advert");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["adminBannerConfig"]);
      queryClient.invalidateQueries(["publicBannerConfig"]);
    },
  });
};

