import apiClient from './apiClient.js';

export const linkParentChild = async (parentId, studentId, relation) =>
  apiClient.post(`/parents/${parentId}/link`, {
    student_id: Number(studentId),
    relation,
  });

export const unlinkParentChild = async (parentId, studentId) =>
  apiClient.delete(`/parents/${parentId}/unlink/${studentId}`);
