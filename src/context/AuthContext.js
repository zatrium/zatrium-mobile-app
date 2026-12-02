import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { auth } from '../api/services';
import { clearTokens, setUnauthorizedHandler } from '../api/client';
import { KEYS, getItem, setItem } from '../api/storage';
import { USE_MOCK } from '../config';
import { slimUser } from '../utils/profile';

const AuthContext = createContext(null);

const persist = (u) => setItem(KEYS.user, JSON.stringify(slimUser(u))).catch(() => {});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  const logout = useCallback(async () => {
    await clearTokens();
    setUser(null);
  }, []);

  // Restore the saved session as soon as the app opens
  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    (async () => {
      try {
        const token = await getItem(KEYS.access);
        const saved = await getItem(KEYS.user);
        if (token && saved) {
          setUser(JSON.parse(saved));
          if (!USE_MOCK) {
            // fetch the fresh profile in the background
            auth
              .me()
              .then((fresh) => fresh && setUser(fresh))
              .catch(() => {});
          }
        }
      } catch (e) {
        // on any problem, show the login screen
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  const login = useCallback(async (params) => {
    const u = await auth.login(params);
    setUser(u);
    return u;
  }, []);

  const register = useCallback(async (params) => {
    const u = await auth.register(params);
    setUser(u);
    return u;
  }, []);

  // Only update in-app state (no API call), for when the backend has already saved it
  const patchLocal = useCallback((patch) => {
    setUser((prev) => {
      const next = { ...prev, ...patch };
      persist(next);
      return next;
    });
  }, []);

  // PATCH /auth/me/ and then update the state
  const updateProfile = useCallback(
    async (patch) => {
      const res = await auth.updateMe(patch);
      patchLocal({ ...patch, ...(res && res.id ? res : {}) });
    },
    [patchLocal]
  );

  const refreshProfile = useCallback(async () => {
    if (USE_MOCK) return;
    const fresh = await auth.me();
    if (fresh) {
      setUser(fresh);
      persist(fresh);
    }
  }, []);

  const value = useMemo(
    () => ({ user, booting, login, register, logout, updateProfile, patchLocal, refreshProfile }),
    [user, booting, login, register, logout, updateProfile, patchLocal, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
