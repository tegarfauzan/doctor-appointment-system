
import axios, { type InternalAxiosRequestConfig } from "axios";
import csrfClient from "./csrfClient";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
const MUTATING_METHODS = new Set(["post", "put", "patch", "delete"]);

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _csrfRetried?: boolean;
};

const isMutatingMethod = (method?: string): boolean =>
  Boolean(method && MUTATING_METHODS.has(method.toLowerCase()));

const hasXsrfCookie = (): boolean =>
  typeof document !== "undefined" &&
  /(?:^|;\s*)XSRF-TOKEN=[^;]+/.test(document.cookie);

let csrfRequest: Promise<unknown> | null = null;

const refreshCsrfCookie = (): Promise<unknown> => {
  if (!csrfRequest) {
    csrfRequest = csrfClient.get("/sanctum/csrf-cookie").finally(() => {
      csrfRequest = null;
    });
  }
  return csrfRequest;
};

export const isPublicPath = (pathname: string): boolean =>
  !pathname.startsWith("/admin") || pathname === "/admin/login";

const apiClient = axios.create({
  // baseURL: "http://localhost:8000/api",
  baseURL: `${BACKEND_URL}/api`,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(async (config: RetryableRequestConfig) => {
  if (
    !config._csrfRetried &&
    isMutatingMethod(config.method) &&
    !hasXsrfCookie()
  ) {
    await refreshCsrfCookie();
  }
  return config;
});

let isRedirectingToLogin = false;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (axios.isAxiosError(error)) {
      const config = error.config as RetryableRequestConfig | undefined;

      if (error.response?.status === 419 && config && !config._csrfRetried) {
        config._csrfRetried = true;
        await refreshCsrfCookie();
        config.headers?.delete?.("X-XSRF-TOKEN");
        return apiClient(config);
      }

      if (
        error.response?.status === 401 &&
        !isRedirectingToLogin &&
        !isPublicPath(window.location.pathname)
      ) {
        isRedirectingToLogin = true;
        window.location.replace("/admin/login");
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
