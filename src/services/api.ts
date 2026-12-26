import axios, { AxiosError } from 'axios';
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import type { ApiResponse } from '@/types/api';

const DEFAULT_ERROR_MESSAGE = 'Lỗi hệ thống, vui lòng thử lại.';
const NETWORK_ERROR_MESSAGE = 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại mạng.';
const AUTH_TOKEN_KEY = 'vnc_auth_token';

export class ApiError extends Error {
  statusCode?: number;
  responseData?: unknown;

  constructor(message: string, statusCode?: number, responseData?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.responseData = responseData;
  }
}

function getErrorMessage(payload: unknown, status?: number): string {
  if (!payload || typeof payload !== 'object' || (typeof Blob !== 'undefined' && payload instanceof Blob)) {
    if (status === 403) {
      return 'Bạn không có quyền truy cập chức năng này.';
    }
    return DEFAULT_ERROR_MESSAGE;
  }

  const errorPayload = payload as Partial<{
    errorMessage: string;
    message: string;
    detail: string;
    title: string;
    errors: Record<string, string[]>;
  }>;

  if (errorPayload.errors && typeof errorPayload.errors === 'object') {
    const firstFieldErrors = Object.values(errorPayload.errors).find(
      (messages) => Array.isArray(messages) && messages.length > 0
    );
    if (firstFieldErrors && firstFieldErrors[0]) {
      return firstFieldErrors[0];
    }
  }

  return (
    errorPayload.errorMessage ||
    errorPayload.message ||
    errorPayload.detail ||
    errorPayload.title ||
    DEFAULT_ERROR_MESSAGE
  );
}

function redirectToLogin() {
  const pathname = window.location.pathname;
  if (pathname === '/login' || pathname === '/admin/login') {
    return;
  }

  const currentPath = `${pathname}${window.location.search}`;
  const loginPath = pathname.startsWith('/admin') ? '/admin/login' : '/login';
  const redirectParam = encodeURIComponent(currentPath);

  window.location.assign(`${loginPath}?redirect=${redirectParam}`);
}

const apiClient = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE_URL as string) || 'http://localhost:5067/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response: AxiosResponse<ApiResponse<unknown>>) => {
    const apiData = response.data;

    if (apiData && apiData.isSuccess === false) {
      return Promise.reject(
        new ApiError(apiData.errorMessage || DEFAULT_ERROR_MESSAGE, response.status, apiData)
      );
    }

    return response;
  },
  (error: AxiosError) => {
    if (error.response) {
      const status = error.response.status;
      const friendlyMessage = getErrorMessage(error.response.data, status);

      if (status === 401) {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem('vnc_user_session');
        redirectToLogin();
      }

      return Promise.reject(new ApiError(friendlyMessage, status, error.response.data));
    }

    return Promise.reject(new Error(NETWORK_ERROR_MESSAGE));
  }
);

export default apiClient;
