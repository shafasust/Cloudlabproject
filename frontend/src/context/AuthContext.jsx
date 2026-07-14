import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { loginUser, registerUser, getCurrentUser } from '../services/api';

/**
 * AuthContext — Global authentication state.
 * Provides user, token, login, register, logout, and isAuthenticated.
 */
const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('ec2_token'));
  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!user && !!token;

  // On mount, try to load user from stored token
  useEffect(() => {
    const loadUser = async () => {
      const storedToken = localStorage.getItem('ec2_token');
      if (!storedToken) {
        setLoading(false);
        return;
      }
      try {
        const res = await getCurrentUser(storedToken);
        setUser(res.data.user);
        setToken(storedToken);
      } catch {
        // Token invalid — clear it
        localStorage.removeItem('ec2_token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const login = useCallback(async (username, password) => {
    const res = await loginUser({ username, password });
    const { user: userData, token: newToken } = res.data;
    localStorage.setItem('ec2_token', newToken);
    setToken(newToken);
    setUser(userData);
    return userData;
  }, []);

  const register = useCallback(async (username, email, password) => {
    const res = await registerUser({ username, email, password });
    const { user: userData, token: newToken } = res.data;
    localStorage.setItem('ec2_token', newToken);
    setToken(newToken);
    setUser(userData);
    return userData;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('ec2_token');
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, isAuthenticated, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
