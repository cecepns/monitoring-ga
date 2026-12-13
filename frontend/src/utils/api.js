import axios from "axios";

export const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "https://api.kingcreativestudio.my.id/monitoring-ga/api",
  timeout: 15000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || "Terjadi kesalahan jaringan";
    return Promise.reject(new Error(message));
  }
);
