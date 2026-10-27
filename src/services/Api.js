import axios from "axios";

// Si VITE_API_URL existe, se asegura de que termine en /api; si no, usa el fallback completo.
const getBaseURL = () => {
  if (import.meta.env.DEV) return '/api';
  
  const envUrl = import.meta.env.VITE_API_URL;
  if (!envUrl) return 'https://fixly-back-6x75.onrender.com/api';
  
  return envUrl.endsWith('/api') ? envUrl : `${envUrl}/api`;
};

const api = axios.create({
  baseURL: getBaseURL(),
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
