import axios from 'axios';
import { useAuthStore } from '../store/authStore.js';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5050/api/v1',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().clearSession();
      if (window.location.pathname !== '/login') {
        window.location.assign('/login?reason=session-expired');
      }
    }
    return Promise.reject(error);
  }
);

export const getApiError = (error, fallback = 'Diçka shkoi keq.') => {
  if (error?.isAxiosError && !error.response) return 'Nuk ka lidhje me serverin. Kontrolloni internetin dhe provoni përsëri.';
  return error?.response?.data?.message || fallback;
};

export default apiClient;
