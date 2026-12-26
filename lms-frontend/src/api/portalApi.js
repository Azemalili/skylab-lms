import apiClient from './apiClient.js';

export const getStudentPortal = async (locationId) =>
  (await apiClient.get('/portal/student', { params: { location_id: locationId } })).data.data;

export const getParentPortal = async (locationId) =>
  (await apiClient.get('/portal/parent', { params: { location_id: locationId } })).data.data;

export const addParentChild = async (locationId, payload) =>
  (await apiClient.post('/portal/parent/children', { ...payload, location_id: locationId })).data.data;

export const updateParentChild = async (locationId, childId, payload) =>
  (await apiClient.put(`/portal/parent/children/${childId}`, { ...payload, location_id: locationId })).data.data;

export const removeParentChild = async (locationId, childId) =>
  (await apiClient.delete(`/portal/parent/children/${childId}`, { params: { location_id: locationId } })).data.data;

export const submitParentApplication = async (locationId, payload) =>
  (await apiClient.post('/portal/parent/applications', { ...payload, location_id: locationId })).data.data;

export const updateParentApplication = async (locationId, applicationId, payload) =>
  (await apiClient.put(`/portal/parent/applications/${applicationId}`, { ...payload, location_id: locationId })).data.data;

export const deleteParentApplication = async (locationId, applicationId) =>
  (await apiClient.delete(`/portal/parent/applications/${applicationId}`, { params: { location_id: locationId } })).data.data;
