import { toast } from "sonner"
import { useAuth } from "@/auth/AuthProvider";
import { useMutation, useQuery } from "react-query";
import { Restaurant, User } from "@/types";
import apiClient from "@/lib/apiClient";

export const useGetMyRestaurant = () => {
  const { token } = useAuth();

  const getMyRestaurantRequest = async (): Promise<Restaurant> => {
    if (!token) throw new Error("Not authenticated");
    return apiClient.get<Restaurant>('/api/my/restaurant', undefined, { token });
  };

  const { data: restaurant, isLoading } = useQuery(
    "fetchMyRestaurant",
    getMyRestaurantRequest,
    { enabled: !!token }
  );

  return { restaurant, isLoading };
}

export const useGetMyUser = () => {
  const { token } = useAuth();

  const getMyUserRequest = async (): Promise<User> => {
    if (!token) throw new Error("Not authenticated");
    return apiClient.get<User>('/api/my/user', undefined, { token });
  };

  const { data: currentUser, isLoading, error } = useQuery(
    "fetchCurrentUser",
    getMyUserRequest,
    { enabled: !!token }
  );

  if (error) {
    toast.error(error.toString());
  }

  return { currentUser, isLoading }
}

type CreateUserRequest = { email: string };

export const useCreateMyUser = () => {
  const { token } = useAuth();

  const createMyUserRequest = async (user: CreateUserRequest) => {
    if (!token) throw new Error("Not authenticated");
    return apiClient.post('/api/my/user', user, { token });
  };

  const {
    mutateAsync: createUser,
    isLoading,
    isError,
    isSuccess,
  } = useMutation(createMyUserRequest);

  return {
    createUser,
    isLoading,
    isError,
    isSuccess,
  };
};

type UpdateMyUserRequest = {
  name: string;
  phoneNumber: string;
  areaName: string;
  streetName: string;
  houseNumber: string;
};

export const useUpdateMyUser = () => {
  const { token } = useAuth();

  const updateMyUserRequest = async (formData: UpdateMyUserRequest) => {
    if (!token) throw new Error("Not authenticated");
    return apiClient.put('/api/my/user', formData, { token });
  };

  const {
    mutateAsync: updateUser,
    isLoading,
    isSuccess,
    error,
    reset,
  } = useMutation(updateMyUserRequest);

  if (isSuccess) {
    toast.success("User Profile Updated Successfully")
  }

  if (error) {
    toast.error(error.toString());
    reset();
  }

  return { updateUser, isLoading };
};

// Mobile Money - Customer APIs
export const useCreateMobileMoneyRequest = () => {
  const { token } = useAuth();

  const createRequest = async (payload: {
    type: string;
    network: string;
    amount: number;
    notes?: string;
    phoneNumber: string;
    customerName: string
  }) => {
    if (!token) throw new Error("Not authenticated");
    return apiClient.post('/api/mobile-money/create', payload, { token });
  };

  return { createRequest };
};

export const useMyMobileMoneyRequests = () => {
  const { token } = useAuth();

  return useQuery(
    ["myMobileMoney"],
    async () => {
      if (!token) throw new Error("Not authenticated");
      return apiClient.get('/api/mobile-money/mine', undefined, { token });
    },
    { enabled: !!token }
  );
};