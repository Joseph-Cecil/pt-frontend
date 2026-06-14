/**
 * Centralized API Client
 * 
 * Provides a consistent interface for all API calls with:
 * - Automatic auth token injection
 * - Standardized error handling
 * - Request/response logging
 * - Type-safe responses
 */

import { toast } from 'sonner';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

// ============================================
// Types
// ============================================

interface ApiClientOptions extends RequestInit {
    token?: string;
    skipAuth?: boolean;
    showErrorToast?: boolean;
}

interface ApiError extends Error {
    status?: number;
    statusText?: string;
    data?: any;
}

// ============================================
// Error Handling
// ============================================

class ApiClientError extends Error implements ApiError {
    status?: number;
    statusText?: string;
    data?: any;

    constructor(message: string, status?: number, statusText?: string, data?: any) {
        super(message);
        this.name = 'ApiClientError';
        this.status = status;
        this.statusText = statusText;
        this.data = data;
    }
}

const handleApiError = async (response: Response, showToast: boolean = true): Promise<never> => {
    let errorMessage = 'An error occurred';
    let errorData: any = null;

    try {
        errorData = await response.json();
        errorMessage = errorData.message || errorData.error || errorMessage;
    } catch {
        // Response might not be JSON
        errorMessage = response.statusText || errorMessage;
    }

    // Show user-friendly toast
    if (showToast) {
        if (response.status === 401) {
            toast.error('Session expired. Please log in again.');
        } else if (response.status === 403) {
            toast.error('Access denied');
        } else if (response.status === 404) {
            toast.error('Resource not found');
        } else if (response.status >= 500) {
            toast.error('Server error. Please try again later.');
        } else {
            toast.error(errorMessage);
        }
    }

    throw new ApiClientError(
        errorMessage,
        response.status,
        response.statusText,
        errorData
    );
};

// ============================================
// Request Helpers
// ============================================

const buildHeaders = (token?: string, customHeaders?: HeadersInit): HeadersInit => {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...customHeaders,
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
};

const buildUrl = (endpoint: string, params?: Record<string, any>): string => {
    const url = new URL(endpoint.startsWith('/') ? endpoint : `/${endpoint}`, API_BASE_URL);

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                url.searchParams.append(key, String(value));
            }
        });
    }

    return url.toString();
};

// ============================================
// Main API Client
// ============================================

const apiClient = {
    /**
     * GET request
     */
    async get<T = any>(
        endpoint: string,
        params?: Record<string, any>,
        options: ApiClientOptions = {}
    ): Promise<T> {
        const { token, skipAuth, showErrorToast = true, ...fetchOptions } = options;

        const url = buildUrl(endpoint, params);
        const headers = buildHeaders(skipAuth ? undefined : token, fetchOptions.headers);

        try {
            const response = await fetch(url, {
                method: 'GET',
                headers,
                credentials: 'include',
                ...fetchOptions,
            });

            if (!response.ok) {
                await handleApiError(response, showErrorToast);
            }

            return await response.json();
        } catch (error) {
            if (error instanceof ApiClientError) {
                throw error;
            }
            throw new ApiClientError('Network error. Please check your connection.');
        }
    },

    /**
     * POST request
     */
    async post<T = any>(
        endpoint: string,
        data?: any,
        options: ApiClientOptions = {}
    ): Promise<T> {
        const { token, skipAuth, showErrorToast = true, ...fetchOptions } = options;

        const url = buildUrl(endpoint);
        const headers = buildHeaders(skipAuth ? undefined : token, fetchOptions.headers);

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers,
                body: data ? JSON.stringify(data) : undefined,
                credentials: 'include',
                ...fetchOptions,
            });

            if (!response.ok) {
                await handleApiError(response, showErrorToast);
            }

            // Handle 204 No Content
            if (response.status === 204) {
                return null as T;
            }

            return await response.json();
        } catch (error) {
            if (error instanceof ApiClientError) {
                throw error;
            }
            throw new ApiClientError('Network error. Please check your connection.');
        }
    },

    /**
     * PATCH request
     */
    async patch<T = any>(
        endpoint: string,
        data?: any,
        options: ApiClientOptions = {}
    ): Promise<T> {
        const { token, skipAuth, showErrorToast = true, ...fetchOptions } = options;

        const url = buildUrl(endpoint);
        const headers = buildHeaders(skipAuth ? undefined : token, fetchOptions.headers);

        try {
            const response = await fetch(url, {
                method: 'PATCH',
                headers,
                body: data ? JSON.stringify(data) : undefined,
                credentials: 'include',
                ...fetchOptions,
            });

            if (!response.ok) {
                await handleApiError(response, showErrorToast);
            }

            if (response.status === 204) {
                return null as T;
            }

            return await response.json();
        } catch (error) {
            if (error instanceof ApiClientError) {
                throw error;
            }
            throw new ApiClientError('Network error. Please check your connection.');
        }
    },

    /**
     * DELETE request
     */
    async delete<T = any>(
        endpoint: string,
        options: ApiClientOptions = {}
    ): Promise<T> {
        const { token, skipAuth, showErrorToast = true, ...fetchOptions } = options;

        const url = buildUrl(endpoint);
        const headers = buildHeaders(skipAuth ? undefined : token, fetchOptions.headers);

        try {
            const response = await fetch(url, {
                method: 'DELETE',
                headers,
                credentials: 'include',
                ...fetchOptions,
            });

            if (!response.ok) {
                await handleApiError(response, showErrorToast);
            }

            if (response.status === 204) {
                return null as T;
            }

            return await response.json();
        } catch (error) {
            if (error instanceof ApiClientError) {
                throw error;
            }
            throw new ApiClientError('Network error. Please check your connection.');
        }
    },

    /**
     * PUT request
     */
    async put<T = any>(
        endpoint: string,
        data?: any,
        options: ApiClientOptions = {}
    ): Promise<T> {
        const { token, skipAuth, showErrorToast = true, ...fetchOptions } = options;

        const url = buildUrl(endpoint);
        const headers = buildHeaders(skipAuth ? undefined : token, fetchOptions.headers);

        try {
            const response = await fetch(url, {
                method: 'PUT',
                headers,
                body: data ? JSON.stringify(data) : undefined,
                credentials: 'include',
                ...fetchOptions,
            });

            if (!response.ok) {
                await handleApiError(response, showErrorToast);
            }

            if (response.status === 204) {
                return null as T;
            }

            return await response.json();
        } catch (error) {
            if (error instanceof ApiClientError) {
                throw error;
            }
            throw new ApiClientError('Network error. Please check your connection.');
        }
    },
};

export default apiClient;
export { ApiClientError };
export type { ApiClientOptions, ApiError };
