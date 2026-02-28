import axios from 'axios';

const API_BASE = 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// Products
export const productsAPI = {
  list: (params) => api.get('/products', { params }),
  get: (id) => api.get(`/products/${id}`),
  trending: (limit = 10) => api.get('/products/trending', { params: { limit } }),
  popular: (limit = 10) => api.get('/products/popular', { params: { limit } }),
  featured: (limit = 12) => api.get('/products/featured', { params: { limit } }),
  related: (id, limit = 8) => api.get(`/products/${id}/related`, { params: { limit } }),
};

// Cart
export const cartAPI = {
  get: () => api.get('/cart'),
  add: (product_id, quantity = 1) => api.post('/cart/add', { product_id, quantity }),
  update: (item_id, quantity) => api.put(`/cart/update/${item_id}`, null, { params: { quantity } }),
  remove: (item_id) => api.delete(`/cart/remove/${item_id}`),
  clear: () => api.delete('/cart/clear'),
};

// Orders
export const ordersAPI = {
  create: (data) => api.post('/orders', data),
  list: () => api.get('/orders'),
  get: (id) => api.get(`/orders/${id}`),
};

// Chat
export const chatAPI = {
  send: (message, session_id) => api.post('/chat', { message, session_id }),
  history: (session_id) => api.get(`/chat/history/${session_id}`),
};

// Recommendations
export const recommendationsAPI = {
  forYou: (limit = 10) => api.get('/recommendations/for-you', { params: { limit } }),
  similar: (product_id, limit = 8) => api.get(`/recommendations/similar/${product_id}`, { params: { limit } }),
  trending: (limit = 10) => api.get('/recommendations/trending', { params: { limit } }),
};

export default api;
