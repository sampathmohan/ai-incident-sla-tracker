import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { getStoredAuth, loginApi, registerApi, setStoredAuth } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredAuth());

  const persistUser = useCallback((authData) => {
    setStoredAuth(authData);
    setUser(authData);
  }, []);

  const login = useCallback(
    async (email, password) => {
      const data = await loginApi({ email, password });
      persistUser(data);
      return data;
    },
    [persistUser]
  );

  const register = useCallback(
    async (payload) => {
      const data = await registerApi(payload);
      persistUser(data);
      return data;
    },
    [persistUser]
  );

  const logout = useCallback(() => {
    persistUser(null);
  }, [persistUser]);

  const value = useMemo(
    () => ({
      user,
      token: user?.token || null,
      isAuthenticated: Boolean(user?.token),
      isEngineer: user?.role === 'ENGINEER',
      login,
      register,
      logout,
    }),
    [user, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
