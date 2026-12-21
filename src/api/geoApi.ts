import { useQuery } from "react-query";
import apiClient from "@/lib/apiClient";

export type GeoCluster = {
  _id: string;
  name: string;
  slug: string;
  isLaunch?: boolean;
};

export type GeoArea = {
  _id: string;
  name: string;
  slug: string;
  aliases?: string[];
  isActive?: boolean;
  cluster: string | GeoCluster;
};

export const HOME_AREA_STORAGE_KEY = "ago.homeAreaId";
/** Sentinel for browsing every launch area until the user picks one. */
export const ALL_AREAS_ID = "all";

export const readStoredHomeAreaId = (): string => {
  try {
    const v = localStorage.getItem(HOME_AREA_STORAGE_KEY) || "";
    return v === ALL_AREAS_ID ? "" : v;
  } catch {
    return "";
  }
};

export const persistHomeAreaId = (areaId: string) => {
  try {
    if (!areaId || areaId === ALL_AREAS_ID) {
      localStorage.removeItem(HOME_AREA_STORAGE_KEY);
      return;
    }
    localStorage.setItem(HOME_AREA_STORAGE_KEY, areaId);
  } catch {
    /* ignore quota / private mode */
  }
};

export const useGeoClusters = () => {
  const { data, isLoading } = useQuery(
    "geoClusters",
    () => apiClient.get<GeoCluster[]>("/api/geo/clusters", undefined, { skipAuth: true })
  );
  return { clusters: data || [], isLoading };
};

export const useGeoAreas = (cluster?: string) => {
  const { data, isLoading } = useQuery(
    ["geoAreas", cluster || "all"],
    () =>
      apiClient.get<GeoArea[]>(
        "/api/geo/areas",
        cluster ? { cluster } : undefined,
        { skipAuth: true }
      )
  );
  return { areas: data || [], isLoading };
};

export type DeliveryQuote = {
  serviceable: boolean;
  feeGhs: number;
  sellerArea?: { id: string; name: string; slug: string };
  deliverTo?: { id: string; name: string; slug: string };
  message?: string;
};

/** Server-authoritative fee for shop area → customer deliver-to. */
export const useDeliveryQuote = (
  sellerArea?: string | null,
  deliverTo?: string | null,
  enabled = true
) =>
  useQuery(
    ["deliveryQuote", sellerArea, deliverTo],
    async (): Promise<DeliveryQuote> => {
      try {
        return await apiClient.get<DeliveryQuote>(
          "/api/geo/quote",
          { from: sellerArea!, to: deliverTo! },
          { skipAuth: true, showErrorToast: false }
        );
      } catch (err: any) {
        return {
          serviceable: false,
          feeGhs: 0,
          message: err?.message || "Not serviceable",
        };
      }
    },
    {
      enabled: Boolean(enabled && sellerArea && deliverTo),
      staleTime: 30_000,
    }
  );
