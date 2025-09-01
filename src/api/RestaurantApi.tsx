import { SearchState } from "@/pages/SearchPage";
import { Restaurant, RestaurantSearchResponse } from "@/types";
import { useQuery } from "react-query";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const useGetRestaurant = (restaurantId?: string) => {
  const getRestaurantByIdRequest = async (): Promise<Restaurant> => {
    const response = await fetch(
      `${API_BASE_URL}/api/restaurant/${restaurantId}`
    );

    if (!response.ok) {
      throw new Error("Failed to get restaurant");
    }

    return response.json();
  };

  const { data: restaurant, isLoading } = useQuery(
    "fetchRestaurant",
    getRestaurantByIdRequest,
    {
      enabled: !!restaurantId,
    }
  );

  return { restaurant, isLoading };
};

export const useGetAllRestaurants = (
  searchState: SearchState,
) => {
  const getAllRestaurantsRequest = async (): Promise<Restaurant[]> => {
    const params = new URLSearchParams();
    params.set("searchQuery", searchState.searchQuery);
    params.set("page", searchState.page.toString());
    params.set("selectedCuisines", searchState.selectedCuisines.join(","));
    params.set("sortOption", searchState.sortOption);

    const response = await fetch(`${API_BASE_URL}/api/restaurant`);

    if(!response.ok){
      throw new Error("Failed to get restaurants");
    }

    return response.json();
  };

  const {data: restaurants, isLoading} = useQuery(
    "fetchRestaurants",
    getAllRestaurantsRequest,
  );

  return {restaurants, isLoading}
}

export const useSearchRestaurants = (
  searchState: SearchState,
  areaName?: string
) => {
  const createSearchRequest = async (): Promise<RestaurantSearchResponse> => {
    const params = new URLSearchParams();
    params.set("searchQuery", searchState.searchQuery);
    params.set("page", searchState.page.toString());
    params.set("selectedCuisines", searchState.selectedCuisines.join(","));
    params.set("sortOption", searchState.sortOption);

    const response = await fetch(
      `${API_BASE_URL}/api/restaurant/search/${areaName}?${params.toString()}`
    );

    if (!response.ok) {
      throw new Error("Failed to get restaurant");
    }

    return response.json();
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

export const useGetAreas = () => {
  const getAreasRequest = async (): Promise<string[]> => {
    const response = await fetch(`${API_BASE_URL}/api/restaurant/areas`);
    if (!response.ok) {
      throw new Error("Failed to load areas");
    }
    return response.json();
  };
  const { data: areas, isLoading } = useQuery("fetchAreas", getAreasRequest);
  return { areas: areas || [], isLoading };
};

export const useGetShopsByArea = (areaName?: string) => {
  const getShopsRequest = async (): Promise<Pick<Restaurant, "_id" | "restaurantName" | "areaName">[]> => {
    const response = await fetch(`${API_BASE_URL}/api/restaurant/areas/${areaName}/shops`);
    if (!response.ok) {
      throw new Error("Failed to load shops");
    }
    return response.json();
  };
  const { data: shops, isLoading } = useQuery(["fetchShopsByArea", areaName], getShopsRequest, { enabled: !!areaName });
  return { shops: shops || [], isLoading };
};