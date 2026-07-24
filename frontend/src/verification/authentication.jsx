import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const clearAuth = useCallback(() => {
    api.clearToken();
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const validateToken = async () => {
      if (!token) {
        return;
      }

      setLoading(true);
      api.setToken(token);

      try {
        const response = await api.auth.me();

        if (response?.user) {
          setUser(response.user);
        } else {
          setUser(response);
        }
      } catch (validationError) {
        clearAuth();
      } finally {
        setLoading(false);
      }
    };

    validateToken();
  }, [token, clearAuth]);

  const login = useCallback(
    async (email, password) => {
      setLoading(true);
      setError(null);

      try {
        const response = await api.auth.login(email, password);
        api.setToken(response.token);
        setToken(response.token);
        setUser(response.user || null);
        return response;
      } catch (signInError) {
        setError(signInError.message);
        throw signInError;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const signup = useCallback(
    async (email, password, name) => {
      setLoading(true);
      setError(null);

      try {
        const response = await api.auth.signup(email, password, name);
        api.setToken(response.token);
        setToken(response.token);
        setUser(response.user || null);
        return response;
      } catch (signUpError) {
        setError(signUpError.message);
        throw signUpError;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await api.auth.logout();
    } catch (logoutError) {
      setError(logoutError.message);
    } finally {
      clearAuth();
      setLoading(false);
    }
  }, [clearAuth]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = {
    user,
    token,
    loading,
    error,
    login,
    signup,
    logout,
    clearError,
    isAuthenticated: !!token,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};
