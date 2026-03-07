import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || '/api'
});

export const uploadResume = (formData) => api.post('/resume/upload', formData);
export const listResumes = () => api.get('/resume');
export const getResume = (id) => api.get(`/resume/${id}`);

export const addJD = (payload) => api.post('/jd/add', payload);
export const listJDs = () => api.get('/jd');
export const getJD = (jobId) => api.get(`/jd/${jobId}`);

export const runMatch = (payload) => api.post('/match', payload);
export const getMatch = (resumeId) => api.get(`/match/${resumeId}`);

export default api;
