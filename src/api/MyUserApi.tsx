import { toast } from "sonner"
import { useAuth } from "@/auth/AuthProvider";
import { useMutation, useQuery } from "react-query";
import { Restaurant, User } from "@/types";


const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const useGetMyRestaurant = () => {
  const {token} = useAuth();

  const getMyRestaurantRequest = async (): Promise<Restaurant> => {
    const response = await fetch(`${API_BASE_URL}/api/my/restaurant`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`
      },
    });

    if(!response.ok) {
      throw new Error("Failed to get restaurant");
    }
    return response.json();
  };

  const {data: restaurant, isLoading} = useQuery(
    "fetchMyRestaurant",
    getMyRestaurantRequest
  );

  return {restaurant, isLoading}; 
}

export const  useGetMyUser = () => {
  const {token} = useAuth();

  const getMyUserRequest = async (): Promise<User> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/my/user`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
  
      if (!response.ok) {
        const errorMessage = await response.text();
        throw new Error(`Failed to fetch user: ${response.status} ${response.statusText} - ${errorMessage}`);
      }
  
      return response.json();
    } catch (error) {
      console.error("Error fetching user data:", error);
      throw error;
    }
  };
  

  const {data: currentUser, isLoading, error} = useQuery("fetchCurrentUser", getMyUserRequest, { enabled: !!token });
  
  if(error) {
    toast.error(error.toString());
  }

  return {currentUser, isLoading}
}

type CreateUserRequest = { email: string };

export const useCreateMyUser = () => {
  const { token } = useAuth();

  const createMyUserRequest = async (user: CreateUserRequest) => {
    const response = await fetch(`${API_BASE_URL}/api/my/user`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(user),
    });

    if (!response.ok) {
      throw new Error("Failed to create user");
    }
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
    const response = await fetch(`${API_BASE_URL}/api/my/user`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    if (!response.ok) {
      throw new Error("Failed to update User");
    }

    return response.json();
  };
  const {
    mutateAsync: updateUser,
    isLoading,
    isSuccess,
    error,
    reset,
  } = useMutation(updateMyUserRequest);

  if(isSuccess){
    toast.success("User Profile Updated Successfully")
  }

  if(error) {
    toast.error(error.toString());
    reset();
  }


  return {updateUser, isLoading};
};

// Mobile Money - Customer APIs
export const useCreateMobileMoneyRequest = () => {
  const { token } = useAuth();
  const createRequest = async (payload: { type: string; network: string; amount: number; notes?: string; phoneNumber: string; customerName: string }) => {
    const res = await fetch(`${API_BASE_URL}/api/mobile-money/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("Failed to create request");
    return res.json();
  };
  return { createRequest };
};

export const useMyMobileMoneyRequests = () => {
  const { token } = useAuth();
  return useQuery(["myMobileMoney"], async () => {
    const res = await fetch(`${API_BASE_URL}/api/mobile-money/mine`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error("Failed to fetch my requests");
    return res.json();
  });
};