import { apiClient } from './authService';

export const adminService = {
  // ── Dashboard & Payments ──
  getDashboardStats: async () => {
    const res = await apiClient.get('/admin/dashboard/stats');
    return res.data;
  },

  getAllPayments: async () => {
    const res = await apiClient.get('/admin/payments');
    return res.data;
  },

  // ── Products / Toys Inventory (Paginated) ──
  getProducts: async ({ category, ageGroup, lowStockOnly, search, sortBy = 'newest', page = 0, size = 20 } = {}) => {
    const params = { page, size, sortBy };
    if (category && category !== 'all') params.category = category;
    if (ageGroup && ageGroup !== 'all') params.ageGroup = ageGroup;
    if (lowStockOnly) params.lowStockOnly = true;
    if (search && search.trim()) params.search = search.trim();
    const res = await apiClient.get('/admin/products', { params });
    return res.data;
  },

  createProduct: async (data) => {
    const res = await apiClient.post('/admin/products', data);
    return res.data;
  },

  updateProduct: async (id, data) => {
    const res = await apiClient.put(`/admin/products/${id}`, data);
    return res.data;
  },

  updateProductStock: async (id, stockQuantity) => {
    const res = await apiClient.patch(`/admin/products/${id}/stock`, { stockQuantity });
    return res.data;
  },

  deleteProduct: async (id) => {
    const res = await apiClient.delete(`/admin/products/${id}`);
    return res.data;
  },

  // ── Categories ──
  getCategories: async () => {
    const res = await apiClient.get('/admin/categories');
    return res.data;
  },

  createCategory: async (data) => {
    const res = await apiClient.post('/admin/categories', data);
    return res.data;
  },

  updateCategory: async (id, data) => {
    const res = await apiClient.put(`/admin/categories/${id}`, data);
    return res.data;
  },

  toggleCategoryStatus: async (id) => {
    const res = await apiClient.patch(`/admin/categories/${id}/toggle`);
    return res.data;
  },

  deleteCategory: async (id) => {
    const res = await apiClient.delete(`/admin/categories/${id}`);
    return res.data;
  },

  // ── Orders (Paginated) ──
  getOrders: async ({ status, page = 0, size = 10 } = {}) => {
    const params = { page, size };
    if (status && status !== 'ALL') params.status = status;
    const res = await apiClient.get('/admin/orders', { params });
    return res.data;
  },

  getOrderById: async (id) => {
    const res = await apiClient.get(`/admin/orders/${id}`);
    return res.data;
  },

  updateOrderStatus: async (id, status) => {
    const res = await apiClient.put(`/admin/orders/${id}/status`, { status });
    return res.data;
  },

  // ── Customers (Paginated) ──
  getCustomers: async ({ search = '', page = 0, size = 15 } = {}) => {
    const params = { page, size };
    if (search && search.trim()) params.search = search.trim();
    const res = await apiClient.get('/admin/customers', { params });
    return res.data;
  },

  toggleCustomerStatus: async (id, enabled) => {
    const res = await apiClient.patch(`/admin/customers/${id}/status`, { enabled });
    return res.data;
  },

  // ── Coupons ──
  getCoupons: async () => {
    const res = await apiClient.get('/admin/coupons');
    return res.data;
  },

  createCoupon: async (data) => {
    const res = await apiClient.post('/admin/coupons', data);
    return res.data;
  },

  updateCoupon: async (id, data) => {
    const res = await apiClient.put(`/admin/coupons/${id}`, data);
    return res.data;
  },

  toggleCouponStatus: async (id) => {
    const res = await apiClient.patch(`/admin/coupons/${id}/toggle`);
    return res.data;
  },

  deleteCoupon: async (id) => {
    const res = await apiClient.delete(`/admin/coupons/${id}`);
    return res.data;
  },

  // ── Reviews Moderation (Paginated) ──
  getReviews: async ({ page = 0, size = 15 } = {}) => {
    const res = await apiClient.get('/admin/reviews', { params: { page, size } });
    return res.data;
  },

  deleteReview: async (id) => {
    const res = await apiClient.delete(`/admin/reviews/${id}`);
    return res.data;
  },
};
