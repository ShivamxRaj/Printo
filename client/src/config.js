// Central API & Socket URL config
// In production: points to hosted Render backend
// In local development: falls back to empty string (uses Vite proxy -> localhost:5000)

const isDev = import.meta.env.DEV;

export const API_BASE = import.meta.env.VITE_API_URL || (isDev ? '' : 'https://printo-api-n2ud.onrender.com');
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || (isDev ? window.location.origin : 'https://printo-api-n2ud.onrender.com');
