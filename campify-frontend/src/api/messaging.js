import api from './axios'

export const getThreads = () => api.get('/api/threads/')
export const getMessages = (threadId) => api.get(`/api/threads/${threadId}/messages/`)
export const sendMessage = (threadId, body) => api.post(`/api/threads/${threadId}/messages/`, { body })