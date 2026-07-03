import { getInitData } from "./telegram";

const BASE = (import.meta.env.VITE_API_BASE || "http://localhost:8000").replace(/\/$/, "");

const ADMIN_TOKEN_KEY = "admin_token";

export function setAdminToken(token) {
  if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
  else localStorage.removeItem(ADMIN_TOKEN_KEY);
}

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

// ---- Web shopper session (plain-browser checkout/login) ----
// Issued by the backend for phone-bound guest orders or Telegram verification.
// Lets the browser see the right order history outside the Mini App.
const WEB_SESSION_KEY = "web_session";

export function getWebSession() {
  return localStorage.getItem(WEB_SESSION_KEY);
}

export function setWebSession(token) {
  if (token) localStorage.setItem(WEB_SESSION_KEY, token);
  else localStorage.removeItem(WEB_SESSION_KEY);
}

async function request(path, { method = "GET", body, admin = false, isForm = false } = {}) {
  const headers = {};
  if (!isForm) headers["Content-Type"] = "application/json";

  if (admin) {
    const token = getAdminToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  } else {
    const initData = getInitData();
    if (initData) {
      headers["X-Telegram-Init-Data"] = initData;
    } else {
      const webSession = getWebSession();
      if (webSession) headers["X-Web-Session"] = webSession;
    }
  }

  const resp = await fetch(`${BASE}/api${path}`, {
    method,
    headers,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });

  if (resp.status === 204) return null;

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const message = data?.detail || `Request failed (${resp.status})`;
    const err = new Error(typeof message === "string" ? message : JSON.stringify(message));
    err.status = resp.status;
    throw err;
  }
  return data;
}

// ---------- Public / Mini App ----------
export const api = {
  // auth
  me: () => request("/auth/me"),
  loginWithTelegram: async (payload) => {
    const data = await request("/auth/telegram/login", { method: "POST", body: payload });
    if (data?.web_session) setWebSession(data.web_session);
    return data;
  },

  // catalog
  listCategories: () => request("/categories"),
  listProducts: ({ q, categoryId, page = 1, pageSize = 20 } = {}) => {
    const params = new URLSearchParams({ page, page_size: pageSize });
    if (q) params.set("q", q);
    if (categoryId) params.set("category_id", categoryId);
    return request(`/products?${params.toString()}`);
  },
  getProduct: (id) => request(`/products/${id}`),

  // orders
  createOrder: async (payload) => {
    const order = await request("/orders", { method: "POST", body: payload });
    // Guest checkout returns a phone-bound session — keep it for order history.
    if (order?.web_session) setWebSession(order.web_session);
    return order;
  },
  myOrders: () => request("/orders"),
  getOrder: (id) => request(`/orders/${id}`),
};

// ---------- Admin ----------
export const adminApi = {
  login: (username, password) =>
    request("/auth/admin/login", { method: "POST", body: { username, password } }),

  dashboard: () => request("/admin/dashboard", { admin: true }),

  listProducts: ({ page = 1, pageSize = 100 } = {}) =>
    request(`/products?include_inactive=true&page=${page}&page_size=${pageSize}`, { admin: true }),
  createProduct: (payload) => request("/products", { method: "POST", body: payload, admin: true }),
  updateProduct: (id, payload) =>
    request(`/products/${id}`, { method: "PATCH", body: payload, admin: true }),
  deleteProduct: (id) => request(`/products/${id}`, { method: "DELETE", admin: true }),
  uploadImage: (file) => {
    const form = new FormData();
    form.append("file", file);
    return request("/products/upload-image", {
      method: "POST",
      body: form,
      admin: true,
      isForm: true,
    });
  },

  listCategories: () => request("/categories"),
  createCategory: (name) => request("/categories", { method: "POST", body: { name }, admin: true }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: "DELETE", admin: true }),

  listOrders: (status) =>
    request(`/orders/admin/all${status ? `?order_status=${status}` : ""}`, { admin: true }),
  updateOrderStatus: (id, status) =>
    request(`/orders/admin/${id}/status`, { method: "PATCH", body: { status }, admin: true }),
};
