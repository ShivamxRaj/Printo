// Central API & Socket URL config
// In production: points to hosted Render backend (ignoring any stale Railway env overrides)
// In local development: falls back to empty string (uses Vite proxy -> localhost:5000)

const isDev = import.meta.env.DEV;
const RENDER_URL = 'https://printo-api-n2ud.onrender.com';

const rawApiUrl = import.meta.env.VITE_API_URL || '';
const envApiUrl = rawApiUrl.includes('railway.app') ? '' : rawApiUrl;

const rawSocketUrl = import.meta.env.VITE_SOCKET_URL || '';
const envSocketUrl = rawSocketUrl.includes('railway.app') ? '' : rawSocketUrl;

export const API_BASE = envApiUrl || (isDev ? '' : RENDER_URL);
export const SOCKET_URL = envSocketUrl || (isDev ? window.location.origin : RENDER_URL);
