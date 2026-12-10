import axios from "axios";

export const TOKEN_KEY = "lazycv_token";

/** One axios instance for the whole app. */
// VITE_API_URL may be a full URL or a bare host name (Render's blueprint passes the host).
const rawApi = import.meta.env.VITE_API_URL || "https://lazycv.onrender.com";
export const API_URL = /^https?:\/\//.test(rawApi) ? rawApi : `https://${rawApi}`;

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Turns an axios error into a sentence a person can read. */
export function errorMessage(error, fallback = "Something went wrong. Please try again.") {
  const status = error?.response?.status;
  const msg = error?.response?.data?.message;
  if (status === 503) return msg || "The AI isn't set up on the server yet.";
  if (msg) return msg;
  if (error?.code === "ECONNABORTED") return "That took too long. Please try again.";
  if (!error?.response) return "Can't reach the server. Check your connection.";
  return fallback;
}
