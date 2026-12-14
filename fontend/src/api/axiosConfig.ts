
import axios from "axios";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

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

let isRedirectingToLogin = false;

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !isRedirectingToLogin &&
      !isPublicPath(window.location.pathname)
    ) {
      isRedirectingToLogin = true;
      window.location.replace("/admin/login");
    }

    return Promise.reject(error);
  }
);

export default apiClient;
