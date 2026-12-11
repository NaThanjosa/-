const API_BASE = import.meta.env.VITE_API_URL || '';

export function getAuthToken() {
  return localStorage.getItem('wanted_admin_token') || '';
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('wanted_admin_token', token);
  } else {
    localStorage.removeItem('wanted_admin_token');
  }
}

export function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${API_BASE}${url}`;
}

export async function apiRequest(path, options = {}) {
  const token = getAuthToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
    error.status = res.status;
    throw error;
  }

  return data;
}

export const api = {
  // Public
  getStorefront: () => apiRequest('/api/public/storefront'),
  trackGameInquiry: (gameId) =>
    apiRequest(`/api/public/games/${gameId}/inquiry`, { method: 'POST' }),

  // Auth
  login: (username, password) =>
    apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    }),
  getMe: () => apiRequest('/api/auth/me'),
  updateCredentials: (payload) =>
    apiRequest('/api/auth/credentials', {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),

  // Admin
  getStats: () => apiRequest('/api/admin/stats'),
  getSalesSummary: () => apiRequest('/api/admin/sales-summary'),
  createSale: (payload) =>
    apiRequest('/api/admin/sales', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  deleteSale: (id) =>
    apiRequest(`/api/admin/sales/${id}`, { method: 'DELETE' }),
  getAdminGames: () => apiRequest('/api/admin/games'),
  createGame: (payload) =>
    apiRequest('/api/admin/games', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  updateGame: (id, payload) =>
    apiRequest(`/api/admin/games/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  toggleGame: (id) =>
    apiRequest(`/api/admin/games/${id}/toggle`, { method: 'PATCH' }),
  toggleFeatured: (id) =>
    apiRequest(`/api/admin/games/${id}/featured`, { method: 'PATCH' }),
  deleteGame: (id) =>
    apiRequest(`/api/admin/games/${id}`, { method: 'DELETE' }),

  getAdminCategories: () => apiRequest('/api/admin/categories'),
  createCategory: (payload) =>
    apiRequest('/api/admin/categories', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  updateCategory: (id, payload) =>
    apiRequest(`/api/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  deleteCategory: (id) =>
    apiRequest(`/api/admin/categories/${id}`, { method: 'DELETE' }),

  getSettings: () => apiRequest('/api/admin/settings'),
  updateSettings: (settings) =>
    apiRequest('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({ settings })
    }),

  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return apiRequest('/api/admin/upload', {
      method: 'POST',
      body: formData
    });
  }
};

