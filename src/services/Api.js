import axios from "axios";

const getBaseURL = () => {
  // Solo usa la ruta relativa si estamos explícitamente en localhost/desarrollo local
  if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    return '/api';
  }

  // En producción (Vercel), lee VITE_API_URL o asigna Render por defecto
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
