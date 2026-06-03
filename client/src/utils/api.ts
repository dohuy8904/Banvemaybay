const API_URL = '/api';

export const fetchApi = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}), // 🔥 fix tránh undefined
  };

  const url = endpoint.startsWith('/api')
    ? endpoint
    : `${API_URL}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // ===== HANDLE UNAUTHORIZED =====
 const isLoginPage = endpoint.includes('/auth/login');

if (response.status === 401 && !isLoginPage) {

  localStorage.removeItem('token');
  localStorage.removeItem('user');

  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }

  throw new Error('Phiên đăng nhập đã hết hạn');
}

  // ===== PARSE RESPONSE =====
  const contentType = response.headers.get('content-type');

  let data;

  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    const text = await response.text();

    if (!response.ok) {
      throw new Error(text || `Request failed with status ${response.status}`);
    }

    return text;
  }

  // ===== HANDLE ERROR =====
  if (!response.ok) {
    throw new Error(data?.error || 'Something went wrong');
  }

  return data;
};