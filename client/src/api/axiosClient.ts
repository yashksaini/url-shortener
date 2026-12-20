import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

import type { ApiResponse } from "./apiHandler";
import type { UserTokenResponse } from "../types/auth";
import { BACKEND_URL } from "../constants";
import { store } from "../store";
import { setAccessToken, logout } from "../store/slices/authSlice";

// Extend Axios config
declare module "axios" {
  export interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
}

export const axiosClient = axios.create({
  baseURL: BACKEND_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Separate client to avoid interceptor recursion
const refreshClient = axios.create({
  baseURL: BACKEND_URL,
  withCredentials: true,
});

let refreshInFlight: Promise<void> | null = null;

async function refreshAccessToken() {
  try {
    const { data } =
      await refreshClient.post<ApiResponse<UserTokenResponse>>("/auth/refresh");
    const token = data.data?.accessToken;
    if (!token) {
      throw new Error("Access token missing from refresh response");
    }

    store.dispatch(setAccessToken(token));
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      store.dispatch(logout());
      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    }
    throw error;
  } finally {
    refreshInFlight = null;
  }
}

// Request interceptor
axiosClient.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.accessToken;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor
axiosClient.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as
      | InternalAxiosRequestConfig
      | undefined;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const skipRefresh = ["/auth/login", "/auth/register", "/auth/refresh"].includes(
      originalRequest.url?.split("?")[0] ?? "",
    );

    if (
      error.response?.status !== 401 ||
      originalRequest._retry ||
      skipRefresh
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    // Concurrent requests share one refresh. The request interceptor
    // attaches the updated Redux token when each request is retried.
    refreshInFlight ??= refreshAccessToken();
    await refreshInFlight;

    return axiosClient(originalRequest);
  },
);
