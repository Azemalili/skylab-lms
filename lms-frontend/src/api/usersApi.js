import apiClient from './apiClient.js';

export const getUsers = async (locationId) =>
  (await apiClient.get('/users', { params: { location_id: locationId } })).data
    .data;

export const addUserRole = async (userId, payload) =>
  (await apiClient.post(`/users/${userId}/roles`, payload)).data.data;

export const updateUserRole = async (userId, assignmentId, payload) =>
  (await apiClient.put(`/users/${userId}/roles/${assignmentId}`, payload)).data
    .data;

export const removeUserRole = async (userId, assignmentId) =>
  apiClient.delete(`/users/${userId}/roles/${assignmentId}`);
