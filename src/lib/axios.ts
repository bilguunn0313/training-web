import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

let isRedirecting = false;

/**
 * Нэвтрэлтгүй хуудас эсэх. menu.* subdomain дээр зам нь "/" байж болно
 * (middleware rewrite хийдэг) тул host-оор ч шалгана.
 */
function isPublicPage(): boolean {
  const { hostname, pathname } = window.location;
  return (
    hostname.startsWith("menu.") ||
    pathname === "/menu" ||
    pathname.startsWith("/kiosk")
  );
}

// Request interceptor - Add token to all requests
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem("token");

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const url = error.config?.url;

    // Handle 401 Unauthorized
    if (status === 401 && typeof window !== "undefined") {
      const currentPath = window.location.pathname;
      const isLoginRequest = url?.includes("/auth/login");

      // Нэвтрэлтгүй хуудас (нийтийн цэс) дээр хугацаа нь дууссан token
      // байвал зөвхөн цэвэрлэнэ — /login руу шидвэл цэс харах боломжгүй болно.
      if (isPublicPage()) {
        localStorage.removeItem("token");
        localStorage.removeItem("currentUser");
        return Promise.reject(error);
      }

      // Only auto-logout if NOT on login page and NOT a login request
      if (!isRedirecting && currentPath !== "/login" && !isLoginRequest) {
        isRedirecting = true;

        localStorage.removeItem("token");
        localStorage.removeItem("currentUser");

        setTimeout(() => {
          window.location.href = "/login";
          isRedirecting = false;
        }, 100);
      }
    }

    // Handle 403 Forbidden
    if (status === 403 && typeof window !== "undefined") {
      window.location.href = "/unauthorized";
    }

    return Promise.reject(error);
  },
);

export default api;
