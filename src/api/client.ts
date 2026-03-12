import axios from 'axios';
import type { SubscriptionItem } from '../types';

const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

/** Base URL for API (for redirects like OAuth). */
export const getApiBase = () => API_BASE;

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth-change'));
    }
    return Promise.reject(err);
  }
);

// Auth
export const signUp = (data: { name: string; email: string; password: string }) =>
  api.post('/auth/signup', data).then((r) => r.data);

export const login = (data: { email: string; password: string }) =>
  api.post('/auth/login', data).then((r) => r.data);

export const loginWithApple = (idToken: string) =>
  api.post('/auth/apple', { id_token: idToken }).then((r) => r.data);

export const getHasAdmin = () => api.get('/auth/has-admin').then((r) => r.data as { hasAdmin: boolean });
export const firstTimeAdminSignup = (data: { name: string; email: string; password: string }) =>
  api.post('/auth/admin/first-time-signup', data).then((r) => r.data);

// User
export const getProfile = () => api.get('/users/profile').then((r) => r.data);
export const updateProfile = (data: { name?: string; email?: string; avatar?: string; about?: string }) =>
  api.patch('/users/profile', data).then((r) => r.data);
export const changePassword = (currentPassword: string, newPassword: string) =>
  api.post('/users/profile/change-password', { currentPassword, newPassword }).then((r) => r.data);
export const uploadAvatar = (file: File) => {
  const form = new FormData();
  form.append('avatar', file);
  return api.post('/users/profile/avatar', form).then((r) => r.data);
};
export const getAllUsers = () => api.get('/users').then((r) => r.data);

export const deleteUser = (id: string) => api.delete(`/users/${id}`).then((r) => r.data);

export const updateUserByAdmin = (id: string, data: { isActive?: boolean }) =>
  api.patch(`/users/${id}`, data).then((r) => r.data);

/** Base URL for assets (e.g. avatars) - no /api suffix */
export const getUploadsBase = () =>
  import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL : `${window.location.origin}`;

// Blogs public
export const getBlogs = (page = 1, limit = 10) =>
  api.get('/blogs/public', { params: { page, limit } }).then((r) => r.data);
export const getBlogBySlug = (slug: string) =>
  api.get(`/blogs/public/slug/${slug}`).then((r) => r.data);

// Blogs admin
export const getAdminBlogs = (page = 1, limit = 20) =>
  api.get('/blogs', { params: { page, limit } }).then((r) => r.data);
export const getBlogById = (id: string) => api.get(`/blogs/${id}`).then((r) => r.data);
export const createBlog = (data: {
  title: string;
  description?: string;
  content: string;
  tags?: string[];
  published?: boolean;
}) => api.post('/blogs', data).then((r) => r.data);
export const updateBlog = (
  id: string,
  data: { title?: string; description?: string; content?: string; tags?: string[]; published?: boolean }
) => api.patch(`/blogs/${id}`, data).then((r) => r.data);
export const deleteBlog = (id: string) => api.delete(`/blogs/${id}`).then((r) => r.data);

// Admin
export const getAdminStats = () => api.get('/admin/stats').then((r) => r.data);

// Earning sites (public)
export const getEarningSites = () => api.get('/earning-sites').then((r) => r.data);
export const getEarningSiteById = (id: string) => api.get(`/earning-sites/${id}`).then((r) => r.data);
export const getMyEarningAccess = () => api.get('/earning-sites/my-access').then((r) => r.data as string[]);
export const getMySubscriptions = () =>
  api.get('/earning-sites/my-subscriptions').then((r) => r.data as SubscriptionItem[]);
export const checkEarningAccess = (id: string) =>
  api.get(`/earning-sites/${id}/check`).then((r) => r.data as { hasAccess: boolean });
export const purchaseEarningSite = (id: string, body?: { txHash?: string }) =>
  api.post(`/earning-sites/${id}/purchase`, body ?? {}).then((r) => r.data);

// Earning sites (admin)
export const getAdminEarningSites = () => api.get('/earning-sites/admin/list').then((r) => r.data);
export const createEarningSite = (data: {
  title: string;
  description?: string;
  url: string;
  price: number;
  currency?: string;
  active?: boolean;
  paymentAddress?: string;
  paymentAmountWei?: string;
}) => api.post('/earning-sites/admin', data).then((r) => r.data);
export const updateEarningSite = (
  id: string,
  data: {
    title?: string;
    description?: string;
    url?: string;
    price?: number;
    currency?: string;
    active?: boolean;
    paymentAddress?: string;
    paymentAmountWei?: string;
  }
) => api.patch(`/earning-sites/admin/${id}`, data).then((r) => r.data);
export const deleteEarningSite = (id: string) => api.delete(`/earning-sites/admin/${id}`).then((r) => r.data);

// Access requests (admin)
export interface AccessRequestItem {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  earningSiteId: string;
  title: string;
  status: string;
  paymentTxHash?: string;
  createdAt: string;
  reviewedAt?: string;
}
export const getAccessRequests = (status?: string) =>
  api.get('/earning-sites/admin/access-requests', { params: status ? { status } : {} }).then((r) => r.data as AccessRequestItem[]);
export const approveAccessRequest = (requestId: string) =>
  api.post(`/earning-sites/admin/access-requests/${requestId}/approve`).then((r) => r.data);
export const rejectAccessRequest = (requestId: string) =>
  api.post(`/earning-sites/admin/access-requests/${requestId}/reject`).then((r) => r.data);
export const revokeAccessRequest = (requestId: string) =>
  api.post(`/earning-sites/admin/access-requests/${requestId}/revoke`).then((r) => r.data);
