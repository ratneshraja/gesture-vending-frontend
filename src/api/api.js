import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // ✅ Handle token expiry — if backend returns 401, clear token and redirect to login
    if (error.response?.status === 401) {
      // Clear all admin auth data
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUsername');
      localStorage.removeItem('adminRole');
      delete api.defaults.headers.common.Authorization;

      // ✅ Only redirect to login if user is on an admin page
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/admin/login';
      }
    }

    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'API request failed';
    return Promise.reject(new Error(message));
  }
);

// ✅ Customer routes - no auth needed
export const getCategories = () => api.get('/categories');
export const getProducts = () => api.get('/products');
export const getProductsByCategory = (categoryId) => api.get(`/products/category/${categoryId}`);
export const getProductById = (id) => api.get(`/products/${id}`);
export const placeOrder = (orderRequest) => api.post('/orders', orderRequest);

// ✅ Admin only login
export const adminLogin = (username, password) =>
  api.post('/auth/login', { username, password });

// ✅ Admin endpoints
export const getOrders = () => api.get('/orders');
export const getAllProducts = () => api.get('/products');
export const createCategory = (name) => api.post('/categories', { name });
export const createProduct = ({ name, categoryId, price, stock }) =>
  api.post('/products', { name, categoryId, price, stock });
export const updateProductPrice = (productId, price) =>
  api.put(`/products/${productId}`, { price });
export const restockProduct = (productId, stock) =>
  api.put(`/products/${productId}/restock`, { stock });
export const deleteProduct = (productId) =>
  api.delete(`/products/${productId}`);
export const deleteCategory = (categoryId) =>
  api.delete(`/categories/${categoryId}`);