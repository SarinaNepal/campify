
import api from './axios'

export const getRequirements = () => api.get('/api/requirements/')
export const getRequirement = (id) => api.get(`/api/requirements/${id}/`)
export const createRequirement = (data) => api.post('/api/requirements/', data)
export const updateRequirement = (id, data) => api.patch(`/api/requirements/${id}/`, data)
export const deleteRequirement = (id) => api.delete(`/api/requirements/${id}/`)
export const updateRequirementStatus = (id, status) => api.patch(`/api/requirements/${id}/status/`, { status })
export const getSkills = () => api.get('/api/skills/')