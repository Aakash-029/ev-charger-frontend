// frontend/src/context/AuthContext.jsx
import React, { createContext, useEffect, useState } from 'react';
import api from '../api';

export const AuthContext = createContext({ user: null });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // check auth endpoint and update user
  async function checkAuth() {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data || null);
    } catch (e) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let mounted = true;
    // initial check
    (async () => {
      await checkAuth();
    })();

    // debounce to avoid many requests in quick succession
    let debounceTimer = null;
    const debouncedCheck = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => { checkAuth(); debounceTimer = null; }, 150);
    };

    // re-check auth when user navigates back/forward
    window.addEventListener('popstate', debouncedCheck);
    // re-check when tab becomes visible
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) debouncedCheck();
    });
    // re-check when window regains focus
    window.addEventListener('focus', debouncedCheck);

    return () => {
      mounted = false;
      window.removeEventListener('popstate', debouncedCheck);
      document.removeEventListener('visibilitychange', debouncedCheck);
      window.removeEventListener('focus', debouncedCheck);
      if (debounceTimer) clearTimeout(debounceTimer);
    };
  }, []);

  const logout = async () => {
    try { await api.post('/auth/logout'); } catch (e) {}
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
