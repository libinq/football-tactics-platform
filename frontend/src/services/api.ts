// frontend/src/services/api.ts
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const tacticService = {
  createTactic: (tactic: any) => api.post('/tactics', tactic),
  getTactics: () => api.get('/tactics'),
  getTactic: (id: string) => api.get(`/tactics/${id}`),
  updateTactic: (id: string, tactic: any) => api.put(`/tactics/${id}`, tactic),
  deleteTactic: (id: string) => api.delete(`/tactics/${id}`),
  analyzeNaturalLanguage: (text: string) => api.post('/tactics/analyze', { text }),
  getSuggestions: (id: string) => api.get(`/tactics/${id}/suggestions`),
};
