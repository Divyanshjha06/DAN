import axios from "axios";

const defaultApiUrl =
  typeof window === "undefined"
    ? "http://127.0.0.1:5000/api"
    : `${window.location.protocol}//${window.location.hostname}:5000/api`;

const configuredApiUrl = import.meta.env.VITE_API_URL;
const isLocalBrowser =
  typeof window !== "undefined" && ["localhost", "127.0.0.1"].includes(window.location.hostname);

export const api = axios.create({
  baseURL: isLocalBrowser && configuredApiUrl ? configuredApiUrl : defaultApiUrl
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("studyai_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) localStorage.removeItem("studyai_token");
    return Promise.reject(error);
  }
);
