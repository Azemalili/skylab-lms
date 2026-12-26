import apiClient from './apiClient.js';

export const getTeachers = async (locationId) =>
  (await apiClient.get('/teachers', { params: { location_id: locationId } })).data.data;

export const getTeacher = async (id, locationId) =>
  (await apiClient.get(`/teachers/${id}`, { params: { location_id: locationId } })).data.data;

export const assignTeacher = async (id, payload) =>
  apiClient.post(`/teachers/${id}/assign`, payload);

export const unassignTeacher = async (id, assignmentId) =>
  apiClient.delete(`/teachers/${id}/unassign/${assignmentId}`);
