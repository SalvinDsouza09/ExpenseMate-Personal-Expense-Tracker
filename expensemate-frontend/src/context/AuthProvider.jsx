import { useState } from 'react';
import api from '../api/axios';
import { AuthContext } from './AuthContext';

// Reads the saved user from the browser. If nothing is saved, returns null.
function readUser() {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
}

export default function AuthProvider({ children }) {
  // When the page loads or refreshes, start from whatever was saved in the browser.
  // That is why you stay logged in after pressing F5.
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(readUser);

  // Called after a successful login or register.
  // "data" is what your backend returned: { token, userId, fullName, email, ... }
  const save = (data) => {
    const profile = { userId: data.userId, fullName: data.fullName, email: data.email };

    // 1) Save in the browser, so it survives a refresh
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(profile));

    // 2) Save in React, so the screen updates immediately
    setToken(data.token);
    setUser(profile);
  };

  // Send email and password to the backend, then save the answer
  const login = async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password });
    save(data);
  };

  const register = async (fullName, email, password) => {
    const { data } = await api.post('/api/auth/register', { fullName, email, password });
    save(data);
  };

  // Forget everything
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  // Put everything into the shared box. Any page can now read these.
  return (
    <AuthContext.Provider
      value={{ user, token, isAuthenticated: Boolean(token), login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}