import apiClient from './apiClient.js';

export const login = async (credentials) =>
  (await apiClient.post('/auth/login', credentials)).data.data;

export const getCurrentUser = async () =>
  (await apiClient.get('/auth/me')).data.data;

export const logout = async () => apiClient.post('/auth/logout');

export const updateProfile = async (payload) =>
  (await apiClient.patch('/auth/profile', payload)).data.data;

export const changePassword = async (payload) =>
  (await apiClient.post('/auth/change-password', payload)).data;

export const setPassword = async (payload) =>
  (await apiClient.post('/auth/set-password', payload)).data;

export const inviteUser = async (payload) =>
  (await apiClient.post('/auth/invite', payload)).data.data;
