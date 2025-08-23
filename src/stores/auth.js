// src/stores/auth.js
import { writable } from 'svelte/store';

function createAuthStore() {
  const { subscribe, set, update } = writable({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false
  });

  return {
    subscribe,
    init() {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');

      if (token && user) {
        try {
          const userData = JSON.parse(user);
          set({
            user: userData,
            token,
            isAuthenticated: true,
            isLoading: false
          });
        } catch (err) {
          console.error('Error parsing stored user:', err);
          this.logout();
        }
      }
    },
    setUser(userData, token) {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      set({
        user: userData,
        token,
        isAuthenticated: true,
        isLoading: false
      });
    },
    updateUser(userData) {
      localStorage.setItem('user', JSON.stringify(userData));
      update(state => ({ ...state, user: userData }));
    },
    setLoading(isLoading) {
      update(state => ({ ...state, isLoading }));
    },
    logout() {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false
      });
    }
  };
}

export const auth = createAuthStore();

export const api = {
  // baseUrl: 'http://localhost:8000',
  baseUrl: 'http://localhost:8080',

  // Enhanced getHeaders with credentials
  getHeaders(includeAuth = true) {
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    if (includeAuth) {
      const token = localStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  },

  // Improved request method with better error handling
  async request(endpoint, { method = 'GET', body = null, auth = true } = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const options = {
      method,
      headers: this.getHeaders(auth),
      credentials: 'include' // Important for cookies/sessions
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, options);

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          errorData = { detail: response.statusText };
        }
        
        if (response.status === 401) {
          auth.logout();
          throw new Error(errorData.detail || 'Session expired. Please login again.');
        }
        
        throw new Error(errorData.detail || `Request failed with status ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  },

  async login(email, password) {
    try {
      const response = await this.request('/login', {
        method: 'POST',
        auth: false,
        body: { email, password }
      });

      // Make sure backend actually gave us what we need
      if (!response.access_token) {
        throw new Error(response.error || 'Invalid login response');
      }

      return response;
    } catch (error) {
      console.error('Login failed:', error);
      throw new Error(error.message || 'Login failed. Please try again.');
    }
  },


  async register(email, username, password) {
    try {
      const response = await this.request('/register', {
        method: 'POST',
        auth: false,
        body: { email, username, password }
      });
      return response;
    } catch (error) {
      console.error('Registration failed:', error);
      throw new Error(error.message || 'Registration failed. Please try again.');
    }
  },

  async verifyToken() {
    try {
      const response = await this.request('/verify-token');
      return response;
    } catch (error) {
      console.error('Token verification failed:', error);
      throw error;
    }
  },

  async logout() {
    try {
      await this.request('/logout', {
        method: 'POST'
      });
    } finally {
      auth.logout();
    }
  }
};