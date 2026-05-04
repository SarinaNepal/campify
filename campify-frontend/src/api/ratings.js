import api from './axios'

export const createRating = (data) => api.post('/api/ratings/', data)
export const getRating = (id) => api.get(`/api/ratings/${id}/`)
export const respondToRating = (id, body) => api.post(`/api/ratings/${id}/response/`, { body })