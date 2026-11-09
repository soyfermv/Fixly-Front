import axios from "axios";

const apiOrigin = import.meta.env.VITE_API_URL || 'https://fixly-back.onrender.com';

const api = axios.create({
  baseURL: import.meta.env.DEV ? '/api' : `${apiOrigin.replace(/\/$/, '')}/api`,
});

api.interceptors.request.use((config) => {
  if (!navigator.onLine && !['get', 'head', 'options'].includes((config.method || 'get').toLowerCase())) {
    return Promise.reject(new Error('Necesitas conexión a internet para completar esta operación.'));
  }
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (!(config.data instanceof FormData)) {
    config.headers["Content-Type"] = "application/json";
  }
  return config;
});

export default api;
