import apiClient from './apiClient.js';

export const listResource = async (endpoint, locationId, params = {}) =>
  (
    await apiClient.get(endpoint, {
      params: { location_id: locationId, ...params },
    })
  ).data.data;

export const createResource = async (endpoint, payload) =>
  (await apiClient.post(endpoint, payload)).data.data;

export const updateResource = async (endpoint, id, payload) =>
  (await apiClient.put(`${endpoint}/${id}`, payload)).data.data;

export const deleteResource = async (endpoint, id) =>
  apiClient.delete(`${endpoint}/${id}`);

export const archiveResource = async (endpoint, id) =>
  apiClient.patch(`${endpoint}/${id}/archive`);

export const restoreResource = async (endpoint, id) =>
  apiClient.patch(`${endpoint}/${id}/restore`);

export const updateApplication = async (id, payload) =>
  (await apiClient.put(`/applications/${id}`, payload)).data.data;

export const acceptApplication = async (id, payload) =>
  (await apiClient.post(`/applications/${id}/accept`, payload)).data.data;

export const rejectApplication = async (id) =>
  apiClient.post(`/applications/${id}/reject`);

export const removeApplication = async (id) =>
  apiClient.delete(`/applications/${id}`);

export const getResource = async (endpoint, id, params = {}) =>
  (await apiClient.get(`${endpoint}/${id}`, { params })).data.data;

export const linkStudentToParent = async ({ parentId, studentId, relation }) =>
  (await apiClient.post(`/parents/${parentId}/link`, {
    student_id: studentId,
    relation,
  })).data;

export const getSubjectTutors = async (id) =>
  (await apiClient.get(`/subjects/${id}/tutors`)).data.data;

export const changeSubjectTutor = async (id, tutorId, assigned, locationId) =>
  (await apiClient.patch(`/subjects/${id}/tutors`, { tutor_id: tutorId, assigned, location_id: locationId })).data.data;

export const saveSubjectTutors = async (id, tutorIds) =>
  (await apiClient.put(`/subjects/${id}/tutors`, { tutor_ids: tutorIds })).data.data;
