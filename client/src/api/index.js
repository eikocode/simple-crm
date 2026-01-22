const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    ...options,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'An error occurred');
  }

  return data;
}

// Auth API
export const auth = {
  register: (data) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  login: (data) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  logout: () => request('/auth/logout', {
    method: 'POST',
  }),
  me: () => request('/auth/me'),
};

// Contacts API
export const contacts = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/contacts${query ? `?${query}` : ''}`);
  },
  get: (id) => request(`/contacts/${id}`),
  create: (data) => request('/contacts', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => request(`/contacts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => request(`/contacts/${id}`, {
    method: 'DELETE',
  }),
};

// Companies API
export const companies = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/companies${query ? `?${query}` : ''}`);
  },
  get: (id) => request(`/companies/${id}`),
  create: (data) => request('/companies', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => request(`/companies/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => request(`/companies/${id}`, {
    method: 'DELETE',
  }),
};

// Interactions API
export const interactions = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/interactions${query ? `?${query}` : ''}`);
  },
  create: (data) => request('/interactions', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  delete: (id) => request(`/interactions/${id}`, {
    method: 'DELETE',
  }),
};
