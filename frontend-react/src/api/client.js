const API_BASE = 'http://localhost:8080/api';
const STORAGE_KEY = 'aegis_ops_auth';

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(auth) {
  if (auth) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

async function request(path, options = {}, onUnauthorized) {
  const auth = getStoredAuth();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (auth?.token) {
    headers.Authorization = `Bearer ${auth.token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && !path.startsWith('/auth/')) {
    if (onUnauthorized) onUnauthorized();
    throw new Error('Session expired. Please sign in again.');
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const err = new Error(data?.message || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }

  return data;
}

export function loginApi(payload) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function registerApi(payload) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchTicketsApi(onUnauthorized) {
  return request('/tickets', { method: 'GET' }, onUnauthorized);
}

export function createTicketApi(payload, onUnauthorized) {
  return request(
    '/tickets',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    onUnauthorized
  );
}

export function resolveTicketApi(id, onUnauthorized) {
  return request(`/tickets/${id}/resolve`, { method: 'PUT' }, onUnauthorized);
}

export function fetchEngineersApi(onUnauthorized) {
  return request('/engineers', { method: 'GET' }, onUnauthorized);
}

export async function probeServices() {
  let springUp = false;
  let mlUp = false;

  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'OPTIONS',
    });
    springUp = res.ok || res.status < 500;
  } catch {
    springUp = false;
  }

  try {
    await fetch('http://localhost:8000/openapi.json', {
      method: 'GET',
      mode: 'no-cors',
    });
    mlUp = true;
  } catch {
    mlUp = false;
  }

  return {
    spring: springUp,
    ml: mlUp,
    atlas: springUp,
  };
}
