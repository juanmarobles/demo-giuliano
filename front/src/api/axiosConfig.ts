import axios from "axios";
import { tokenStore } from "@/lib/tokenStore";

const baseURL = import.meta.env.VITE_API_URL;

if (!baseURL) {
  console.warn("Falta configurar VITE_API_URL en el archivo .env");
}

export const apiClient = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 20_000,
});

apiClient.interceptors.request.use((config) => {
  const token = tokenStore.get();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Acá se puede centralizar el manejo de errores HTTP.
    // No borrar la sesión automáticamente ante cualquier 401:
    // primero implementar el flujo de refresh token del backend.
    return Promise.reject(error);
  },
);
