import api from './axios'

export const register = (data) => api.post('/api/auth/register/', data)
export const login = (data) => api.post('/api/auth/login/', data)
export const logout = (data) => api.post('/api/auth/logout/', data)
export const getProfile = () => api.get('/api/auth/profile/')
export const updateProfile = (data) => api.patch('/api/auth/profile/', data)