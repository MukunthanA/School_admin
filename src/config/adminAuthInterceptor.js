import axios from "axios";
import BASE_API from "@/config/api";

const normalizedBaseApi = String(BASE_API || "").replace(/\/+$/, "");

function isBaseApiUrl(url) {
  if (!url || !normalizedBaseApi) return false;
  return String(url).startsWith(normalizedBaseApi);
}

function getAdminHeaders() {
  const token = localStorage.getItem("admin_token");
  const adminId = localStorage.getItem("admin_id");
  const adminType = localStorage.getItem("admin_type");

  if (!token || !adminId || !adminType) {
    return null;
  }

  return {
    Authorization: `Bearer ${token}`,
    "Admin-Id": adminId,
    "Admin-Type": adminType
  };
}

function isBusAuthContext(router, requestUrl) {
  const url = String(requestUrl || "");
  if (
    url.includes("/transport/bus_login.php") ||
    url.includes("/transport/driver_login.php") ||
    url.includes("/transport/driver_logout.php") ||
    url.includes("/transport/resolve_bus_qr.php")
  ) {
    return true;
  }
  const currentPath = router?.currentRoute?.value?.path || "";
  return (
    currentPath === "/bus-login" ||
    currentPath === "/bus-qr-scanner" ||
    currentPath === "/bus-attendance"
  );
}

function shouldAttachAdminHeaders(router, requestUrl) {
  if (!isBaseApiUrl(requestUrl)) return false;
  const url = String(requestUrl || "");
  if (
    url.includes("/transport/bus_login.php") ||
    url.includes("/transport/driver_login.php") ||
    url.includes("/transport/driver_logout.php") ||
    url.includes("/transport/resolve_bus_qr.php")
  ) {
    return false;
  }
  const currentPath = router?.currentRoute?.value?.path || "";
  if (currentPath === "/bus-login" || currentPath === "/bus-qr-scanner") {
    return false;
  }
  if (
    currentPath === "/bus-attendance" &&
    (localStorage.getItem("driver_token") || localStorage.getItem("bus_token"))
  ) {
    return false;
  }
  return true;
}

function clearAdminSession(router, requestUrl) {
  if (isBusAuthContext(router, requestUrl)) {
    return;
  }
  if (String(requestUrl || "").includes("/auth/login.php")) {
    return;
  }
  localStorage.removeItem("adminLoggedIn");
  localStorage.removeItem("adminUser");
  localStorage.removeItem("admin_token");
  localStorage.removeItem("admin_id");
  localStorage.removeItem("admin_type");

  if (router && router.currentRoute?.value?.path !== "/login") {
    router.push("/login");
  }
}

function resolveAxiosUrl(config) {
  if (!config) return "";
  if (config.baseURL) {
    return `${String(config.baseURL).replace(/\/+$/, "")}/${String(config.url || "").replace(/^\/+/, "")}`;
  }
  return config.url || "";
}

export function setupAdminApiAuth(router) {
  // 1. Axios interceptor
  axios.interceptors.request.use((config) => {
    const fullUrl = resolveAxiosUrl(config);

    if (shouldAttachAdminHeaders(router, fullUrl)) {
      const authHeaders = getAdminHeaders();
      if (authHeaders) {
        config.headers = config.headers || {};
        Object.entries(authHeaders).forEach(([key, value]) => {
          if (!config.headers[key]) {
            config.headers[key] = value;
          }
        });
      }
    }
    return config;
  });

  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      const fullUrl = resolveAxiosUrl(error?.config);
      if (error?.response?.status === 401 && isBaseApiUrl(fullUrl)) {
        clearAdminSession(router, fullUrl);
      }
      return Promise.reject(error);
    }
  );

  // 2. Fetch wrapper for views that call window.fetch directly
  if (typeof window !== "undefined" && typeof window.fetch === "function" && !window.__adminFetchPatched) {
    const originalFetch = window.fetch.bind(window);
    window.__adminFetchPatched = true;

    window.fetch = async (input, init = {}) => {
      const url = typeof input === "string" ? input : input?.url;
      let nextInit = init;

      if (shouldAttachAdminHeaders(router, url)) {
        const authHeaders = getAdminHeaders();
        if (authHeaders) {
          const mergedHeaders = new Headers(
            init?.headers || (input instanceof Request ? input.headers : undefined)
          );
          Object.entries(authHeaders).forEach(([key, value]) => {
            if (!mergedHeaders.has(key)) {
              mergedHeaders.set(key, value);
            }
          });
          nextInit = { ...init, headers: mergedHeaders };
        }
      }

      const response = await originalFetch(input, nextInit);

      if (response.status === 401 && isBaseApiUrl(url)) {
        clearAdminSession(router, url);
      }

      return response;
    };
  }
}
