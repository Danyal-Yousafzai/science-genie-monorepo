const DEFAULT_API_BASE_URL = "https://ai-scientist-backend.onrender.com";

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

export const API_BASE_URL = (rawBaseUrl || DEFAULT_API_BASE_URL).replace(/\/+$/, "");

export const API_ENDPOINTS = {
  generate: `${API_BASE_URL}/api/generate`,
  review: `${API_BASE_URL}/api/review`,
} as const;
