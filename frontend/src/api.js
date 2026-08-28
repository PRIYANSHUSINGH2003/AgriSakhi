import axios from 'axios';

// During Vite development, call FastAPI directly instead of relying only on
// the dev proxy. This makes backend availability explicit and avoids proxy
// errors being mistaken for React application failures.
const configuredBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');
const defaultBase = import.meta.env.DEV ? 'http://127.0.0.1:8000' : '';

export const API_BASE_URL = configuredBase || defaultBase;

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

export async function getInfo() { return (await api.get('/api/info')).data; }
export async function health() { return (await api.get('/api/health')).data; }
export async function ask(payload) { return (await api.post('/api/query', payload)).data; }
export async function diagnose(file, crop, language) {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('crop', crop || '');
  fd.append('language', language || 'en-IN');
  return (await api.post('/api/diagnose', fd, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
}
