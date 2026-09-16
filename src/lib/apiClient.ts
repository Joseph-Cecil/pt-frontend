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
import {
    API_BASE_URL,
    CREDENTIALS,
    buildUrl as buildSharedUrl,
    extractErrorMessage,
    messageForStatus,
    isJwtToken,
} from './http';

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
    const { message, data } = await extractErrorMessage(response);

    if (showToast) {
        toast.error(messageForStatus(response.status, message));
    }

    throw new ApiClientError(message, response.status, response.statusText, data);
};

// ============================================
// Request Helpers
// ============================================

const buildHeaders = (token?: string, customHeaders?: HeadersInit): HeadersInit => {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...customHeaders,
    };

    if (isJwtToken(token)) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
};

const buildUrl = (endpoint: string, params?: Record<string, any>): string =>
    buildSharedUrl(endpoint, params);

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
        // `headers` is pulled out separately: spreading fetchOptions after setting
        // headers used to replace the built object wholesale, silently dropping
        // Content-Type and Authorization whenever a caller passed one header.
        const { token, skipAuth, showErrorToast = true, headers: customHeaders, ...fetchOptions } = options;

        const url = buildUrl(endpoint, params);
        const headers = buildHeaders(skipAuth ? undefined : token, customHeaders);

        try {
            const response = await fetch(url, {
                method: 'GET',
                credentials: CREDENTIALS,
                ...fetchOptions,
                headers,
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
        // `headers` is pulled out separately: spreading fetchOptions after setting
        // headers used to replace the built object wholesale, silently dropping
        // Content-Type and Authorization whenever a caller passed one header.
        const { token, skipAuth, showErrorToast = true, headers: customHeaders, ...fetchOptions } = options;

        const url = buildUrl(endpoint);
        const headers = buildHeaders(skipAuth ? undefined : token, customHeaders);

        try {
            const response = await fetch(url, {
                method: 'POST',
                body: data ? JSON.stringify(data) : undefined,
                credentials: CREDENTIALS,
                ...fetchOptions,
                headers,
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
        // `headers` is pulled out separately: spreading fetchOptions after setting
        // headers used to replace the built object wholesale, silently dropping
        // Content-Type and Authorization whenever a caller passed one header.
        const { token, skipAuth, showErrorToast = true, headers: customHeaders, ...fetchOptions } = options;

        const url = buildUrl(endpoint);
        const headers = buildHeaders(skipAuth ? undefined : token, customHeaders);

        try {
            const response = await fetch(url, {
                method: 'PATCH',
                body: data ? JSON.stringify(data) : undefined,
                credentials: CREDENTIALS,
                ...fetchOptions,
                headers,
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
        // `headers` is pulled out separately: spreading fetchOptions after setting
        // headers used to replace the built object wholesale, silently dropping
        // Content-Type and Authorization whenever a caller passed one header.
        const { token, skipAuth, showErrorToast = true, headers: customHeaders, ...fetchOptions } = options;

        const url = buildUrl(endpoint);
        const headers = buildHeaders(skipAuth ? undefined : token, customHeaders);

        try {
            const response = await fetch(url, {
                method: 'DELETE',
                credentials: CREDENTIALS,
                ...fetchOptions,
                headers,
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
        // `headers` is pulled out separately: spreading fetchOptions after setting
        // headers used to replace the built object wholesale, silently dropping
        // Content-Type and Authorization whenever a caller passed one header.
        const { token, skipAuth, showErrorToast = true, headers: customHeaders, ...fetchOptions } = options;

        const url = buildUrl(endpoint);
        const headers = buildHeaders(skipAuth ? undefined : token, customHeaders);

        try {
            const response = await fetch(url, {
                method: 'PUT',
                body: data ? JSON.stringify(data) : undefined,
                credentials: CREDENTIALS,
                ...fetchOptions,
                headers,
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
