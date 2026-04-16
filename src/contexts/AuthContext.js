import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { setAuthToken } from '../api/api';

const AuthContext = createContext(null);

// ✅ Set token immediately on module load (before any component mounts)
const storedToken = localStorage.getItem('adminToken');
if (storedToken) {
  setAuthToken(storedToken);
}

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('adminToken') || null);
  const [username, setUsername] = useState(() => localStorage.getItem('adminUsername') || null);
  const [role, setRole] = useState(() => localStorage.getItem('adminRole') || null);

  // ✅ Keep axios token in sync whenever token state changes
  useEffect(() => {
    if (token) {
      setAuthToken(token);
    } else {
      setAuthToken(null);
    }
  }, [token]);

  const login = ({ token, username, role }) => {
    if (role === 'admin') {
      localStorage.setItem('adminToken', token);
      localStorage.setItem('adminUsername', username);
      localStorage.setItem('adminRole', role);
    }
    setToken(token);
    setUsername(username);
    setRole(role);
    setAuthToken(token);
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUsername');
    localStorage.removeItem('authRole');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUsername');
    localStorage.removeItem('adminRole');
    setToken(null);
    setUsername(null);
    setRole(null);
    setAuthToken(null);
  };

  const value = useMemo(
    () => ({
      token,
      username,
      role,
      login,
      logout,
      isAuthenticated: Boolean(token),
      isAdmin: role === 'admin',
      isCustomer: role === 'customer',
    }),
    [token, username, role]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};