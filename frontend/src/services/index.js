// src/services/propertyService.js
import api from './api';

export const propertyService = {
  getAll: (params) => api.get('/properties', { params }),
  getOne: (id) => api.get(`/properties/${id}`),
  getMap: () => api.get('/properties/map'),
  getStats: () => api.get('/properties/stats'),
  create: (data) => api.post('/properties', data),
  update: (id, data) => api.put(`/properties/${id}`, data),
  delete: (id) => api.delete(`/properties/${id}`)
};

// src/services/paymentService.js
export const paymentService = {
  getAll: (params) => api.get('/payments', { params }),
  getRevenueStats: () => api.get('/payments/revenue-stats'),
  initiateEsewa: (data) => api.post('/payments/esewa/initiate', data),
  verifyEsewa: (params) => api.get('/payments/esewa/verify', { params }),
  initiateKhalti: (data) => api.post('/payments/khalti/initiate', data),
  verifyKhalti: (data) => api.post('/payments/khalti/verify', data),
  bankTransfer: (data) => api.post('/payments/bank-transfer', data),
  verify: (id) => api.put(`/payments/${id}/verify`)
};

// src/services/bookingService.js
export const bookingService = {
  getAll: (params) => api.get('/bookings', { params }),
  getOne: (id) => api.get(`/bookings/${id}`),
  create: (data) => api.post('/bookings', data),
  approve: (id) => api.put(`/bookings/${id}/approve`),
  reject: (id, reason) => api.put(`/bookings/${id}/reject`, { reason }),
  cancel: (id, reason) => api.put(`/bookings/${id}/cancel`, { reason })
};

// src/services/userService.js
export const userService = {
  getAll: (params) => api.get('/users', { params }),
  getOne: (id) => api.get(`/users/${id}`),
  getStats: () => api.get('/users/stats'),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`)
};

// src/services/agentService.js
export const agentService = {
  getAll: (params) => api.get('/agents', { params }),
  getOne: (id) => api.get(`/agents/${id}`),
  create: (data) => api.post('/agents', data),
  update: (id, data) => api.put(`/agents/${id}`, data),
  delete: (id) => api.delete(`/agents/${id}`),
  assign: (agentId, propertyId) => api.post(`/agents/${agentId}/assign`, { propertyId })
};

// src/services/notificationService.js
export const notificationService = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`)
};
