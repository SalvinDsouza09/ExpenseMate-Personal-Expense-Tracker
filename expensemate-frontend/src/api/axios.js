import axios from 'axios';

// 1. Create a ready-made "messenger" that always talks to your backend
const api = axios.create({
  baseURL: 'http://localhost:8080',
});

// 2. BEFORE every request is sent: if we have a saved token, attach it.
//    This is what you did by hand in Postman (Authorization: Bearer ...)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 3. AFTER every response: if the backend says 401 (token expired or invalid),
//    delete the saved login and go to the login page.
//    Exception: calls to /api/auth (login/register) must not redirect,
//    because a wrong password also returns 401 and the user is already on that page.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    if (error.response?.status === 401 && !url.startsWith('/api/auth')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;