import apiClient from './apiClient.js';

export const getOverview = async (locationId, contextRole) =>
  (await apiClient.get('/overview', { params: { location_id: locationId, context_role: contextRole } })).data.data;
