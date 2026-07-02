const API_URL = 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

const handleResponse = async (res) => {
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || `Request failed with status ${res.status}`);
  }
  return res.json();
};

export const api = {
  // Auth
  login: async (username, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await handleResponse(res);
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    return data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getUser: () => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  // CRUD Helper generator
  crud: (resource) => ({
    list: () => fetch(`${API_URL}/${resource}`, { headers: getHeaders() }).then(handleResponse),
    create: (data) => fetch(`${API_URL}/${resource}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse),
    update: (id, data) => fetch(`${API_URL}/${resource}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse),
    delete: (id) => fetch(`${API_URL}/${resource}/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    }).then(handleResponse)
  }),

  // Specific APIs
  dutySlips: {
    list: () => fetch(`${API_URL}/duty-slips`, { headers: getHeaders() }).then(handleResponse),
    update: (id, data) => fetch(`${API_URL}/duty-slips/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse)
  },

  invoices: {
    list: () => fetch(`${API_URL}/invoices`, { headers: getHeaders() }).then(handleResponse),
    create: (data) => fetch(`${API_URL}/invoices`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse)
  },

  payments: {
    list: () => fetch(`${API_URL}/payments`, { headers: getHeaders() }).then(handleResponse),
    create: (data) => fetch(`${API_URL}/payments`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse)
  },

  settlements: {
    list: () => fetch(`${API_URL}/settlements`, { headers: getHeaders() }).then(handleResponse),
    update: (id, data) => fetch(`${API_URL}/settlements/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse)
  },

  dashboard: {
    getStats: () => fetch(`${API_URL}/dashboard/stats`, { headers: getHeaders() }).then(handleResponse),
    getAuditLogs: () => fetch(`${API_URL}/dashboard/audit-logs`, { headers: getHeaders() }).then(handleResponse)
  }
};
