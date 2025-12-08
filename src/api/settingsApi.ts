import apiClient from "@/lib/apiClient";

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
    return apiClient.get<UserSettings>('/api/user/settings', undefined, { token });
};

// Update user settings
export const updateUserSettings = async (
    token: string,
    updates: Partial<UserSettings>
): Promise<UserSettings> => {
    const data = await apiClient.patch<{ settings: UserSettings }>('/api/user/settings', updates, { token });
    return data.settings;
};

// Reset tutorial progress
export const resetTutorialProgress = async (token: string, tutorialId?: string): Promise<UserSettings> => {
    const data = await apiClient.post<{ settings: UserSettings }>(
        '/api/user/settings/reset-tutorial',
        { tutorialId },
        { token }
    );
    return data.settings;
};

