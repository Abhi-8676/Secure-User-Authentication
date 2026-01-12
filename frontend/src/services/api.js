import axios from 'axios';
import * as authService from './auth.service';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const api = axios.create({
  baseURL: BASE,
  withCredentials: true, // important: send cookies (refresh token)
  headers: { 'Content-Type': 'application/json' }
});

// Attach access token to requests
api.interceptors.request.use((cfg) => {
  const token = authService.getAccessToken();
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Response interceptor to handle 401 -> try refresh once and replay request
let isRefreshing = false;
let failedQueue = [];

function processQueue(error, token = null) {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
}

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalReq = err.config;
    if (!originalReq || originalReq._retry) return Promise.reject(err);

    if (err.response && err.response.status === 401) {
      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalReq.headers.Authorization = 'Bearer ' + token;
            return api(originalReq);
          })
          .catch((e) => Promise.reject(e));
      }

      originalReq._retry = true;
      isRefreshing = true;

      return new Promise(async (resolve, reject) => {
        try {
          const newToken = await authService.refresh();
          if (!newToken) throw new Error('Could not refresh token');
          processQueue(null, newToken);
          originalReq.headers.Authorization = 'Bearer ' + newToken;
          resolve(api(originalReq));
        } catch (e) {
          processQueue(e, null);
          reject(e);
        } finally {
          isRefreshing = false;
        }
      });
    }

    return Promise.reject(err);
  }
);

export default api;