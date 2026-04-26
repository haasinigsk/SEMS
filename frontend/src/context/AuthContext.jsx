/**
 * SEMS — Auth Context
 * 
 * Provides auth state (user, token, login, logout, register)
 * to all components via React Context.
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('sems_token');
    const savedUser = localStorage.getItem('sems_user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      connectSocket(savedToken);
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: jwt, user: userData } = res.data.data;

    localStorage.setItem('sems_token', jwt);
    localStorage.setItem('sems_user', JSON.stringify(userData));
    setToken(jwt);
    setUser(userData);
    connectSocket(jwt);

    return userData;
  }, []);

  const register = useCallback(async (data) => {
    const res = await api.post('/auth/register', data);
    const { token: jwt, user: userData } = res.data.data;

    localStorage.setItem('sems_token', jwt);
    localStorage.setItem('sems_user', JSON.stringify(userData));
    setToken(jwt);
    setUser(userData);
    connectSocket(jwt);

    return userData;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('sems_token');
    localStorage.removeItem('sems_user');
    setToken(null);
    setUser(null);
    disconnectSocket();
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
