import axios from 'axios';
import { Platform } from 'react-native';
import { Product, Order, SecurityLog, AuthUser, ChatMessage, UserRole } from '../types';

// For Android emulator, host loopback is 10.0.2.2. For Web / iOS, localhost works.
const DEFAULT_HOST = Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';
export const API_BASE_URL = `${DEFAULT_HOST}/api`;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 8000,
});

// ---- Authentication API ----
export const registerApi = (data: {
  username: string;
  email?: string;
  password: string;
  role: UserRole;
  security_key?: string;
}) => apiClient.post<{ message: string; user: AuthUser }>('/auth/register/', data);

export const loginApi = (data: { username: string; password: string }) =>
  apiClient.post<{ message: string; user: AuthUser }>('/auth/login/', data);

export const elevateToAdminApi = (data: {
  username: string;
  password: string;
  security_key: string;
}) => apiClient.post<{ message: string; user: AuthUser }>('/auth/elevate-to-admin/', data);

export const getMeApi = () => apiClient.get<AuthUser>('/auth/me/');

// ---- Products API ----
export const getProducts = () => apiClient.get<Product[]>('/products/');
export const getProduct = (id: number) => apiClient.get<Product>(`/products/${id}/`);
export const createProduct = (data: Partial<Product>) => apiClient.post<Product>('/products/', data);
export const updateProduct = (id: number, data: Partial<Product>) => apiClient.put<Product>(`/products/${id}/`, data);
export const deleteProduct = (id: number) => apiClient.delete(`/products/${id}/`);

// ---- Orders API ----
export const getOrders = () => apiClient.get<Order[]>('/orders/');
export const getOrder = (id: number) => apiClient.get<Order>(`/orders/${id}/`);
export const createOrder = (data: { user: number; product: number; quantity: number; total_price?: number }) =>
  apiClient.post<Order>('/orders/', data);
export const updateOrderStatus = (id: number, status: Order['status']) =>
  apiClient.patch<Order>(`/orders/${id}/`, { status });
export const deleteOrder = (id: number) => apiClient.delete(`/orders/${id}/`);

// ---- Security Logs API ----
export const getSecurityLogs = () => apiClient.get<SecurityLog[]>('/security-logs/');

// ---- Chat & Bargaining API ----
export const getChatMessages = () => apiClient.get<ChatMessage[]>('/chat/');
export const sendChatMessage = (data: Partial<ChatMessage>) => apiClient.post<ChatMessage>('/chat/', data);
export const updateChatMessage = (id: number, data: Partial<ChatMessage>) =>
  apiClient.patch<ChatMessage>(`/chat/${id}/`, data);

export default apiClient;
