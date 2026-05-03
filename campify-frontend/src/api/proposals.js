import api from './axios'

export const getProposals = () => api.get('/api/proposals/')
export const getProposal = (id) => api.get(`/api/proposals/${id}/`)
export const submitProposal = (data) => api.post('/api/proposals/', data)
export const shortlistProposal = (id) => api.post(`/api/proposals/${id}/shortlist/`)
export const acceptProposal = (id) => api.post(`/api/proposals/${id}/accept/`)
export const rejectProposal = (id) => api.post(`/api/proposals/${id}/reject/`)
export const withdrawProposal = (id) => api.post(`/api/proposals/${id}/withdraw/`)