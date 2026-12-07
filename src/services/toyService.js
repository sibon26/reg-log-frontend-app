import apiClient from './authService';

/**
 * Toy Catalog, Orders & Verified Reviews Service.
 */
export const toyService = {
  getToys: async (params = {}) => {
    const cleanParams = {};
    if (params.category && params.category !== 'all') cleanParams.category = params.category;
    if (params.ageGroup && params.ageGroup !== 'all') cleanParams.ageGroup = params.ageGroup;
    if (params.brand && params.brand !== 'all') cleanParams.brand = params.brand;
    if (params.material && params.material !== 'all') cleanParams.material = params.material;
    if (params.minRating) cleanParams.minRating = params.minRating;
    if (params.safetyOnly) cleanParams.safetyOnly = true;
    if (params.inStockOnly) cleanParams.inStockOnly = true;
    if (params.minPrice) cleanParams.minPrice = params.minPrice;
    if (params.maxPrice) cleanParams.maxPrice = params.maxPrice;
    if (params.search && params.search.trim()) cleanParams.search = params.search.trim();

    const response = await apiClient.get('/toys', { params: cleanParams });
    return response.data;
  },

  /**
   * Fetch paginated toy catalog (built for 850+ items).
   */
  getToysPaged: async (params = {}) => {
    const cleanParams = {
      page: params.page ?? 0,
      size: params.size ?? 24,
      sortBy: params.sortBy || 'featured',
    };
    if (params.category && params.category !== 'all') cleanParams.category = params.category;
    if (params.ageGroup && params.ageGroup !== 'all') cleanParams.ageGroup = params.ageGroup;
    if (params.brand && params.brand !== 'all') cleanParams.brand = params.brand;
    if (params.material && params.material !== 'all') cleanParams.material = params.material;
    if (params.minRating) cleanParams.minRating = params.minRating;
    if (params.safetyOnly) cleanParams.safetyOnly = true;
    if (params.inStockOnly) cleanParams.inStockOnly = true;
    if (params.minPrice) cleanParams.minPrice = params.minPrice;
    if (params.maxPrice) cleanParams.maxPrice = params.maxPrice;
    if (params.search && params.search.trim()) cleanParams.search = params.search.trim();

    const response = await apiClient.get('/toys/paged', { params: cleanParams });
    return response.data;
  },

  getToyById: async (id) => {
    const response = await apiClient.get(`/toys/${id}`);
    return response.data;
  },

  createToy: async (data) => {
    const response = await apiClient.post('/toys', data);
    return response.data;
  },

  updateToy: async (id, data) => {
    const response = await apiClient.put(`/toys/${id}`, data);
    return response.data;
  },

  deleteToy: async (id) => {
    const response = await apiClient.delete(`/toys/${id}`);
    return response.data;
  },

  validateCoupon: async (code, amount) => {
    const response = await apiClient.get('/coupons/validate', {
      params: { code, amount },
    });
    return response.data;
  },

  createOrder: async (orderPayload) => {
    const response = await apiClient.post('/orders', orderPayload);
    return response.data;
  },

  getMyOrders: async () => {
    const response = await apiClient.get('/orders/my');
    return response.data;
  },

  getActiveCategories: async () => {
    const response = await apiClient.get('/categories');
    return response.data;
  },

  getProductReviews: async (productId, page = 0, size = 8) => {
    const response = await apiClient.get(`/products/${productId}/reviews`, {
      params: { page, size },
    });
    return response.data;
  },

  canReviewProduct: async (productId) => {
    const response = await apiClient.get(`/products/${productId}/can-review`);
    return response.data;
  },

  addProductReview: async (productId, data) => {
    const response = await apiClient.post(`/products/${productId}/reviews`, data);
    return response.data;
  },

  getWishlist: async () => {
    const response = await apiClient.get('/wishlist');
    return response.data;
  },

  getWishlistIds: async () => {
    const response = await apiClient.get('/wishlist/ids');
    return response.data;
  },

  toggleWishlistItem: async (toyId) => {
    const response = await apiClient.post(`/wishlist/${toyId}/toggle`);
    return response.data;
  },

  removeWishlistItem: async (toyId) => {
    const response = await apiClient.delete(`/wishlist/${toyId}`);
    return response.data;
  },

  syncWishlist: async (toyIds = []) => {
    const response = await apiClient.post('/wishlist/sync', toyIds);
    return response.data;
  },

  cancelOrder: async (orderId) => {
    const response = await apiClient.put(`/orders/${orderId}/cancel`);
    return response.data;
  },

  getMyStockAlerts: async () => {
    const response = await apiClient.get('/stock-alerts/my');
    return response.data;
  },

  getMyStockAlertIds: async () => {
    const response = await apiClient.get('/stock-alerts/ids');
    return response.data;
  },

  toggleStockAlert: async (toyId) => {
    const response = await apiClient.post(`/stock-alerts/${toyId}/toggle`);
    return response.data;
  },

  getChatStatus: async () => {
    const response = await apiClient.get('/chat/status');
    return response.data;
  },

  sendChatMessage: async (message, history = [], lastShownToyIds = [], customSpaceUrl = '') => {
    const response = await apiClient.post('/chat', {
      message,
      history,
      lastShownToyIds,
      customSpaceUrl: customSpaceUrl || undefined,
    });
    return response.data;
  },
};
