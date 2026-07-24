const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

class ApiService {
  constructor() {
    this.baseURL = API_URL;
    this.token = null;
  }

  setToken(token) {
    this.token = token;
  }

  clearToken() {
    this.token = null;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const config = {
      ...options,
      headers,
    };

    const response = await fetch(url, config);
    const responseText = await response.text();
    const responseBody = responseText ? JSON.parse(responseText) : null;

    if (!response.ok) {
      const errorMessage = responseBody?.message || `HTTP ${response.status}`;
      throw new Error(errorMessage);
    }

    return responseBody;
  }

  async get(endpoint, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'GET',
    });
  }

  async post(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async delete(endpoint, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'DELETE',
    });
  }

  async patch(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  auth = {
    login: (email, password) =>
      this.post('/auth/login', { email, password }),
    signup: (email, password, name) =>
      this.post('/auth/signup', { email, password, name }),
    logout: () => this.post('/auth/logout', {}),
    refresh: () => this.post('/auth/refresh', {}),
    me: () => this.get('/auth/me'),
  };

  orgs = {
    create: (organisation) => this.post('/orgs', organisation),
    list: () => this.get('/orgs'),
  };

  inventory = {
    list: () => this.get('/inventory'),
    confirm: (inventoryId) => this.patch(`/inventory/${inventoryId}/confirm`, {}),
  };

  distributions = {
    create: (orgId, inventoryIds) =>
      this.post('/distributions', { orgId, inventoryIds }),
    myAssignments: () => this.get('/distributions/me'),
    signOff: (distributionId) => this.patch(`/distributions/${distributionId}/signoff`, {}),
  };
}

export const api = new ApiService();
