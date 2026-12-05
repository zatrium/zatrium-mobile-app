import axios from 'axios';
import { API_BASE_URL, AUTH_PUBLIC_PATHS, ENDPOINTS } from '../config';
import { KEYS, getItem, setItem, removeItem } from './storage';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { Accept: 'application/json' },
});

// Set by AuthContext so the user is logged out when token refresh fails
let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

export async function saveTokens({ access, refresh }) {
  if (access) await setItem(KEYS.access, access);
  if (refresh) await setItem(KEYS.refresh, refresh);
}

export async function clearTokens() {
  await removeItem(KEYS.access);
  await removeItem(KEYS.refresh);
  await removeItem(KEYS.user);
}

// Every response is { code, msg, data }. Screens and services only see `data`.
const isEnvelope = (b) => b && typeof b === 'object' && !Array.isArray(b) && 'code' in b && 'msg' in b && 'data' in b;

api.interceptors.request.use(async (config) => {
  const token = await getItem(KEYS.access);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = null;

api.interceptors.response.use(
  (res) => {
    if (isEnvelope(res.data)) res.data = res.data.data;
    return res;
  },
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const isPublic = original && AUTH_PUBLIC_PATHS.some((p) => (original.url || '').includes(p));

    if (status === 401 && original && !original._retry && !isPublic) {
      original._retry = true;
      try {
        if (!refreshing) {
          refreshing = (async () => {
            const refresh = await getItem(KEYS.refresh);
            if (!refresh) throw new Error('no refresh token');
            const res = await axios.post(`${API_BASE_URL}${ENDPOINTS.refresh}`, { refresh });
            const access = res.data?.data?.access ?? res.data?.access;
            if (!access) throw new Error('refresh failed');
            await saveTokens({ access });
            return access;
          })().finally(() => {
            refreshing = null;
          });
        }
        const newAccess = await refreshing;
        original.headers.Authorization = `Bearer ${newAccess}`;
        return api(original);
      } catch (e) {
        await clearTokens();
        onUnauthorized();
      }
    }
    return Promise.reject(error);
  }
);

const label = (key) => String(key).replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

// Turns an API error ({ code, msg, data: {field: ["message"]} }) into one readable line
export function errorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const body = err?.response?.data;
  if (!err?.response && err?.message === 'Network Error') return 'Could not reach the server. Check your internet connection.';
  const where = `${err?.response?.status ?? ''} ${err?.config?.method?.toUpperCase() ?? ''} ${err?.config?.url ?? ''}`.trim();
  if (!body) return err?.message || fallback;
  // HTML or other non-JSON replies (wrong address, server crash): show what was called so it can be traced
  if (typeof body === 'string') return body.length < 200 ? body : `${fallback} (${where})`;

  if (err.response.status === 429) {
    const secs = body?.data?.retryAfterSec;
    return secs ? `Too many attempts. Please try again in ${secs} seconds.` : body.msg || 'Too many attempts. Please try again later.';
  }

  const fields = body.data && typeof body.data === 'object' ? body.data : null;
  if (fields) {
    const [key, val] = Object.entries(fields)[0] || [];
    const m = Array.isArray(val) ? val[0] : typeof val === 'string' ? val : null;
    if (m) return key === 'non_field_errors' || key === 'detail' ? String(m) : `${label(key)}: ${m}`;
  }
  if (body.msg) return String(body.msg);
  if (body.detail) return String(body.detail);
  return `${fallback} (${where})`;
}

// Handles both DRF pagination ({count, results}) and plain lists
export const unwrap = (data) => (Array.isArray(data) ? data : data?.results ?? []);

export default api;
