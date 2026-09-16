import type { SearchState } from "@/types";
import { Restaurant, RestaurantSearchResponse } from "@/types";
import { useQuery } from "react-query";
import apiClient from "@/lib/apiClient";

export const useGetRestaurant = (restaurantId?: string) => {
  const getRestaurantByIdRequest = async (): Promise<Restaurant> => {
    if (!restaurantId) throw new Error("Restaurant ID required");
    return apiClient.get<Restaurant>(`/api/restaurant/${restaurantId}`, undefined, { skipAuth: true });
  };

  const { data: restaurant, isLoading, isFetching } = useQuery(
    ["fetchRestaurant", restaurantId],
    getRestaurantByIdRequest,
    {
      enabled: !!restaurantId,
    }
  );

  const isStale =
    Boolean(restaurantId) &&
    Boolean(restaurant) &&
    String(restaurant._id) !== String(restaurantId);

  return {
    restaurant: isStale ? undefined : restaurant,
    isLoading: isLoading || isStale || (isFetching && !restaurant),
  };
};

export const useGetAllRestaurants = (
  searchState: SearchState,
) => {
  const getAllRestaurantsRequest = async (): Promise<Restaurant[]> => {
    const params = {
      searchQuery: searchState.searchQuery,
      page: searchState.page.toString(),
      selectedCuisines: searchState.selectedCuisines.join(","),
      sortOption: searchState.sortOption,
    };

    return apiClient.get<Restaurant[]>('/api/restaurant', params, { skipAuth: true });
  };

  const { data: restaurants, isLoading } = useQuery(
    "fetchRestaurants",
    getAllRestaurantsRequest,
  );

  return { restaurants, isLoading }
}

export const useSearchRestaurants = (
  searchState: SearchState,
  areaName?: string
) => {
  const createSearchRequest = async (): Promise<RestaurantSearchResponse> => {
    if (!areaName) throw new Error("Area name required");

    const params = {
      searchQuery: searchState.searchQuery,
      page: searchState.page.toString(),
      selectedCuisines: searchState.selectedCuisines.join(","),
      sortOption: searchState.sortOption,
    };

    return apiClient.get<RestaurantSearchResponse>(
      `/api/restaurant/search/${areaName}`,
      params,
      { skipAuth: true }
    );
  };

  const { data: results, isLoading } = useQuery(
    ["searchRestaurants", areaName, searchState],
    createSearchRequest,
    { enabled: !!areaName }
  );

  return {
    results,
    isLoading,
  };
};

export type BuyFromMode = "same" | "any" | string;

export const useDirectorySearch = (
  searchState: SearchState,
  deliverTo?: string,
  buyFrom: BuyFromMode = "same",
  options?: { enabled?: boolean }
) => {
  const createSearchRequest = async (): Promise<RestaurantSearchResponse> => {
    const area = deliverTo?.trim() || "all";
    const params: Record<string, string> = {
      deliverTo: area,
      buyFrom: area === "all" ? "any" : buyFrom,
      q: searchState.searchQuery,
      page: searchState.page.toString(),
      selectedCuisines: searchState.selectedCuisines.join(","),
      sortOption: searchState.sortOption,
    };
    return apiClient.get<RestaurantSearchResponse>(
      "/api/restaurant/search",
      params,
      { skipAuth: true }
    );
  };

  const { data: results, isLoading } = useQuery(
    ["directorySearch", deliverTo || "all", buyFrom, searchState],
    createSearchRequest,
    { enabled: options?.enabled !== false }
  );

  return { results, isLoading };
};

export const useGetAreas = () => {
  const getAreasRequest = async (): Promise<string[]> => {
    return apiClient.get<string[]>('/api/restaurant/areas', undefined, { skipAuth: true });
  };

  const { data: areas, isLoading } = useQuery("fetchAreas", getAreasRequest);
  return { areas: areas || [], isLoading };
};

export const useGetShopsByArea = (areaName?: string) => {
  const getShopsRequest = async (): Promise<Pick<Restaurant, "_id" | "restaurantName" | "areaName">[]> => {
    if (!areaName) throw new Error("Area name required");
    return apiClient.get<Pick<Restaurant, "_id" | "restaurantName" | "areaName">[]>(
      `/api/restaurant/areas/${areaName}/shops`,
      undefined,
      { skipAuth: true }
    );
  };

  const { data: shops, isLoading } = useQuery(
    ["fetchShopsByArea", areaName],
    getShopsRequest,
    { enabled: !!areaName }
  );

  return { shops: shops || [], isLoading };
};