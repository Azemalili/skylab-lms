import apiClient from './apiClient.js';

export const getAttendance = async (locationId, contextRole, filters = {}) =>
  (await apiClient.get('/attendance', { params: { location_id: locationId, context_role: contextRole, ...filters } })).data.data;

export const getAttendanceSetup = async (locationId, contextRole) =>
  (await apiClient.get('/attendance/setup', { params: { location_id: locationId, context_role: contextRole } })).data.data;

export const saveAttendance = async (records) =>
  apiClient.post('/attendance', records);

export const updateAttendance = async (id, payload) =>
  apiClient.put(`/attendance/${id}`, payload);

export const deleteAttendance = async (id) =>
  apiClient.delete(`/attendance/${id}`);
