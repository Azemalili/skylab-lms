import apiClient from './apiClient.js';

export const getPayments = async (locationId) =>
  (await apiClient.get('/payments', { params: { location_id: locationId } })).data.data;

export const createPayment = async (payload) =>
  (await apiClient.post('/payments', payload)).data.data;

export const deletePayment = async (id) => apiClient.delete(`/payments/${id}`);

export const getEnrollmentPayments = async (enrollmentId) =>
  (await apiClient.get(`/payments/enrollment/${enrollmentId}`)).data.data;
