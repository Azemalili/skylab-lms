import apiClient from './apiClient.js';

export const getCoreValues = async (locationId) =>
  (await apiClient.get('/core-values', { params: { location_id: locationId } })).data.data;
export const createCoreValue = async (payload) => apiClient.post('/core-values', payload);
export const evaluateCoreValue = async (payload) => apiClient.post('/core-values/evaluate', payload);
export const deleteCoreValue = async (id) => apiClient.delete(`/core-values/${id}`);

export const getSoftSkills = async (locationId) =>
  (await apiClient.get('/soft-skills', { params: { location_id: locationId } })).data.data;
export const createSoftSkill = async (payload) => apiClient.post('/soft-skills', payload);
export const evaluateSoftSkill = async (payload) => apiClient.post('/soft-skills/evaluate', payload);
export const deleteSoftSkill = async (id) => apiClient.delete(`/soft-skills/${id}`);
