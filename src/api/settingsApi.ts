import { useAuth } from "@/auth/AuthProvider";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

export interface UserSettings {
    _id: string;
    user: string;
    notifications: {
        orders: boolean;
        delivery: boolean;
        promotions: boolean;
        email: boolean;
        mobile_money: boolean;
        gas: boolean;
        wellness: boolean;
    };
    tutorials: {
        autoStart: boolean;
        completedTutorials: string[];
    };
    theme: "light" | "dark" | "auto";
    language: string;
    createdAt: string;
    updatedAt: string;
}

// Get user settings
export const getUserSettings = async (token: string): Promise<UserSettings> => {
    const response = await fetch(`${API_BASE_URL}/api/user/settings`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to fetch settings");
    }

    return response.json();
};

// Update user settings
export const updateUserSettings = async (
    token: string,
    updates: Partial<UserSettings>
): Promise<UserSettings> => {
    const response = await fetch(`${API_BASE_URL}/api/user/settings`, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
    });

    if (!response.ok) {
        throw new Error("Failed to update settings");
    }

    const data = await response.json();
    return data.settings;
};

// Reset tutorial progress
export const resetTutorialProgress = async (token: string, tutorialId?: string): Promise<UserSettings> => {
    const response = await fetch(`${API_BASE_URL}/api/user/settings/reset-tutorial`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ tutorialId }),
    });

    if (!response.ok) {
        throw new Error("Failed to reset tutorial");
    }

    const data = await response.json();
    return data.settings;
};
