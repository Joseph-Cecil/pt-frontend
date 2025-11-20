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
  imageFile: File; // ← Changed to File object
  title?: string;
  redirectLink?: string;
  order?: number;
  isActive?: boolean;
};

export const useCreateAdvert = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateAdvertPayload) => {
      const formData = new FormData();
      
      // Append the image file
      formData.append("imageFile", payload.imageFile);
      
      // Append other fields
      if (payload.title) formData.append("title", payload.title);
      if (payload.redirectLink) formData.append("redirectLink", payload.redirectLink);
      if (payload.order !== undefined) formData.append("order", payload.order.toString());
      if (payload.isActive !== undefined) formData.append("isActive", payload.isActive.toString());

      const response = await fetch(`${API_BASE_URL}/api/admin/banner`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          // Don't set Content-Type - browser will set it with proper boundary for multipart/form-data
        },
        body: formData,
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

type UpdateAdvertPayload = {
  id: string;
  imageFile?: File; // ← Optional for updates
  title?: string;
  redirectLink?: string;
  order?: number;
  isActive?: boolean;
};

export const useUpdateAdvert = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...payload }: UpdateAdvertPayload) => {
      const formData = new FormData();
      
      // Append the image file if provided
      if (payload.imageFile) {
        formData.append("imageFile", payload.imageFile);
      }
      
      // Append other fields
      if (payload.title !== undefined) formData.append("title", payload.title);
      if (payload.redirectLink !== undefined) formData.append("redirectLink", payload.redirectLink);
      if (payload.order !== undefined) formData.append("order", payload.order.toString());
      if (payload.isActive !== undefined) formData.append("isActive", payload.isActive.toString());

      const response = await fetch(`${API_BASE_URL}/api/admin/banner/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Failed to update advert");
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