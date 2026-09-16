import axios from 'axios';
import { API_BASE_URL } from '@/lib/http';

// Base URL is shared with api/apiFetch and lib/apiClient — see lib/http.ts for
// why three clients exist and which to use in new code.

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Response interceptor to handle errors globally
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const url: string = error.config?.url ?? '';
        const isAuthEndpoint =
          url.includes("/api/auth/login") ||
          url.includes("/api/auth/register") ||
          url.includes("/api/auth/otp/");
        if (error.response?.status === 401 && !isAuthEndpoint) {
            // 401 on a non-auth endpoint means session expired, not wrong credentials
            console.warn('Unauthorized request - session may have expired');
        }
        return Promise.reject(error);
    }
);

export default apiClient;
