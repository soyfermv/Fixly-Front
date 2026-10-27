import axios from "axios";

// Determina la URL base correcta según el entorno
const getBaseURL = () => {
  // En entorno local de desarrollo usa el proxy Vite
  if (import.meta.env.DEV) return '/api';

  // En producción (Vercel) lee la variable
  const envUrl = import.meta.env.VITE_API_URL;
  
  // Si no existe la variable, usa el backend de Render por defecto
  if (!envUrl) return 'https://fixly-back-6x75.onrender.com/api';
  
  // Si la variable no termina en '/api', se lo agrega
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
