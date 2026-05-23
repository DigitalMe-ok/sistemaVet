const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';

class ApiClient {
  constructor() {
    this.baseURL = API_URL;
    this._refreshing = null;
  }

  getHeaders(extra = {}) {
    const token = localStorage.getItem('accessToken');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...extra,
    };
  }

  async refreshTokens() {
    if (this._refreshing) return this._refreshing;
    this._refreshing = (async () => {
      const rt = localStorage.getItem('refreshToken');
      if (!rt) return false;
      try {
        const res = await fetch(`${this.baseURL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: rt }),
        });
        if (!res.ok) return false;
        const { data } = await res.json();
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        return true;
      } catch {
        return false;
      } finally {
        this._refreshing = null;
      }
    })();
    return this._refreshing;
  }

  async request(endpoint, options = {}, retry = true) {
    const res = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers: { ...this.getHeaders(), ...options.headers },
    });

    if (res.status === 401 && retry) {
      const ok = await this.refreshTokens();
      if (ok) return this.request(endpoint, options, false);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      window.dispatchEvent(new Event('auth:logout'));
      return { status: 'fail', message: 'Sesión expirada' };
    }

    const data = await res.json().catch(() => ({ status: 'fail', message: 'Error de red' }));
    return data;
  }

  get(endpoint) {
    return this.request(endpoint);
  }

  post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  put(endpoint, body) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  patch(endpoint, body) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  async postForm(endpoint, formData) {
    const token = localStorage.getItem('accessToken');
    const res = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    return res.json().catch(() => ({ status: 'fail', message: 'Error de red' }));
  }

  async putForm(endpoint, formData) {
    const token = localStorage.getItem('accessToken');
    const res = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'PUT',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    return res.json().catch(() => ({ status: 'fail', message: 'Error de red' }));
  }
}

export const api = new ApiClient();
