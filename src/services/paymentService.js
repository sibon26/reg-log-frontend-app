import apiClient from './authService';

/**
 * Payment Gateway Service.
 * Supports Official Razorpay Test Mode & Built-in Demo Simulation.
 */
export const paymentService = {
  getRazorpayStatus: async () => {
    const response = await apiClient.get('/payments/razorpay/status');
    return response.data;
  },

  createRazorpayOrder: async (data) => {
    const response = await apiClient.post('/payments/razorpay/order', data);
    return response.data;
  },

  verifyRazorpayPayment: async (data) => {
    const response = await apiClient.post('/payments/razorpay/verify', data);
    return response.data;
  },

  recordRazorpayFailure: async (data) => {
    const response = await apiClient.post('/payments/razorpay/failure', data);
    return response.data;
  },

  initiatePayment: async (data) => {
    const response = await apiClient.post('/payments/initiate', data);
    return response.data;
  },

  processPayment: async (data) => {
    const response = await apiClient.post('/payments/process', data);
    return response.data;
  },

  getPaymentStatus: async (transactionId) => {
    const response = await apiClient.get(`/payments/${transactionId}`);
    return response.data;
  },

  getPaymentHistory: async () => {
    const response = await apiClient.get('/payments/history');
    return response.data;
  },
};

export default paymentService;
