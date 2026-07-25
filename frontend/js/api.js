/* ==============================================================
   FreshMart API client
   - Talks to the Express backend at /api/*
   - If the backend isn't reachable (e.g. you're just previewing
     the frontend files on their own), it falls back to a small
     built-in demo catalog so the site still browses & carts fine.
     Checkout/login naturally need the real backend running.
   ============================================================== */

const API_BASE = (window.location.origin.startsWith("file")) ? "http://localhost:5000/api" : "/api";

let DEMO_MODE = false;
let DEMO_PRODUCTS = null;

async function loadDemoProducts() {
  if (DEMO_PRODUCTS) return DEMO_PRODUCTS;
  const res = await fetch("backend-seed-fallback/products.json").catch(() => null);
  DEMO_PRODUCTS = res && res.ok ? await res.json() : [];
  return DEMO_PRODUCTS;
}

function authHeaders() {
  const token = localStorage.getItem("fm_token");
  return token ? { Authorization: "Bearer " + token } : {};
}

async function apiRequest(path, { method = "GET", body, auth = false } = {}) {
  try {
    const res = await fetch(API_BASE + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(auth ? authHeaders() : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Request failed");
    DEMO_MODE = false;
    return data;
  } catch (err) {
    if (err.message === "Failed to fetch" || err instanceof TypeError) {
      DEMO_MODE = true;
      throw new Error("DEMO_MODE");
    }
    throw err;
  }
}

const Api = {
  async getProducts(params = {}) {
    const qs = new URLSearchParams(params).toString();
    try {
      return await apiRequest("/products" + (qs ? "?" + qs : ""));
    } catch (e) {
      const all = await loadDemoProducts();
      let list = all;
      if (params.search) {
        const s = params.search.toLowerCase();
        list = list.filter((p) => p.name.toLowerCase().includes(s));
      }
      if (params.department) list = list.filter((p) => p.department === params.department);
      if (params.category) list = list.filter((p) => p.category === params.category);
      return list;
    }
  },

  async getProduct(slug) {
    try {
      return await apiRequest("/products/" + slug);
    } catch (e) {
      const all = await loadDemoProducts();
      return all.find((p) => p.slug === slug);
    }
  },

  async getCategories() {
    try {
      return await apiRequest("/products/categories");
    } catch (e) {
      const all = await loadDemoProducts();
      return [...new Set(all.map((p) => p.category))];
    }
  },

  register(payload) {
    return apiRequest("/auth/register", { method: "POST", body: payload });
  },
  login(payload) {
    return apiRequest("/auth/login", { method: "POST", body: payload });
  },
  me() {
    return apiRequest("/auth/me", { auth: true });
  },
  saveAddress(payload) {
    return apiRequest("/auth/address", { method: "PUT", body: payload, auth: true });
  },

  placeOrder(payload) {
    return apiRequest("/orders", { method: "POST", body: payload, auth: true });
  },
  payOrder(id, payload) {
    return apiRequest(`/orders/${id}/pay`, { method: "POST", body: payload, auth: true });
  },
  createPaymentIntent(amount) {
    return apiRequest("/orders/create-payment-intent", { method: "POST", body: { amount }, auth: true });
  },
  myOrders() {
    return apiRequest("/orders/mine", { auth: true });
  },
  getOrder(id) {
    return apiRequest("/orders/" + id, { auth: true });
  },

  adminStats() {
    return apiRequest("/admin/stats", { auth: true });
  },
  adminOrders() {
    return apiRequest("/admin/orders", { auth: true });
  },
  adminUpdateOrderStatus(id, status) {
    return apiRequest(`/admin/orders/${id}/status`, { method: "PUT", body: { status }, auth: true });
  },
};
