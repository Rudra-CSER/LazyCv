import { api, TOKEN_KEY } from "../../../services/api.js";

export async function register(username, email, password) {
  const response = await api.post("/api/auth/register", { username, email, password });
  return response.data; // { requiresOtp: true, email }
}

export async function verifyOtp(email, otp) {
  const response = await api.post("/api/auth/verify-otp", { email, otp });
  if (response.data?.token) localStorage.setItem(TOKEN_KEY, response.data.token);
  return response.data;
}

export async function login(email, password) {
  const response = await api.post("/api/auth/login", { email, password });
  if (response.data?.token) localStorage.setItem(TOKEN_KEY, response.data.token);
  return response.data;
}

export async function logout() {
  try {
    const response = await api.get("/api/auth/logout");
    return response.data;
  } finally {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function getMe() {
  const response = await api.get("/api/auth/get-me");
  return response.data;
}
