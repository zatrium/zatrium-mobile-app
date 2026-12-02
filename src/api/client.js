import axios from 'axios';
import { API_BASE_URL, ENDPOINTS } from '../config';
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

api.interceptors.request.use(async (config) => {
  const token = await getItem(KEYS.access);
  // TODO: if Django uses TokenAuthentication, use 'Token' instead of 'Bearer'
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    if (status === 401 && original && !original._retry && !original.url.includes(ENDPOINTS.login)) {
      original._retry = true;
      try {
        if (!refreshing) {
          refreshing = (async () => {
            const refresh = await getItem(KEYS.refresh);
            if (!refresh) throw new Error('no refresh token');
            const { data } = await axios.post(`${API_BASE_URL}${ENDPOINTS.refresh}`, { refresh });
            await saveTokens({ access: data.access, refresh: data.refresh });
            return data.access;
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

// Converts DRF errors into one readable message
// {"detail": "..."} | {"field": ["msg"]} | {"non_field_errors": ["msg"]}
export function errorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (!err?.response && err?.message === 'Network Error') return 'Could not reach the server. Check your internet connection.';
  if (!data) return err?.message || fallback;
  if (typeof data === 'string') return data.length < 200 ? data : fallback;
  if (data.detail) return String(data.detail);
  const first = Object.values(data)[0];
  if (Array.isArray(first)) return String(first[0]);
  if (typeof first === 'string') return first;
  return fallback;
}

// Handles both DRF pagination ({count, results}) and plain lists
export const unwrap = (data) => (Array.isArray(data) ? data : data?.results ?? []);

export default api;
