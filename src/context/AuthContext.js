import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { auth, profile } from '../api/services';
import { clearTokens, setUnauthorizedHandler } from '../api/client';
import { KEYS, getItem, setItem } from '../api/storage';
import { USE_MOCK_ACCOUNT } from '../config';
import { slimUser } from '../utils/profile';

const AuthContext = createContext(null);

const persist = (u) => setItem(KEYS.user, JSON.stringify(slimUser(u))).catch(() => {});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  const logout = useCallback(async () => {
    await auth.logout();
    await clearTokens();
    setUser(null);
  }, []);

  // Merge account fields into the current user and save the result
  const mergeUser = useCallback((fresh) => {
    if (!fresh) return;
    setUser((prev) => {
      const next = { ...prev, ...fresh };
      persist(next);
      return next;
    });
  }, []);

  // Account fields first, then (for staff) every profile section
  const loadRemote = useCallback(
    async (role) => {
      const fresh = await auth.me();
      mergeUser(fresh);
      if ((fresh?.role || role) === 'staff') mergeUser(await profile.load());
    },
    [mergeUser]
  );

  // Restore the saved session as soon as the app opens
  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    (async () => {
      try {
        const token = await getItem(KEYS.access);
        const saved = await getItem(KEYS.user);
        if (token && saved) {
          setUser(JSON.parse(saved));
          if (!USE_MOCK_ACCOUNT) {
            // fetch the fresh account details in the background
            loadRemote(JSON.parse(saved).role).catch(() => {});
          }
        }
      } catch (e) {
        // on any problem, show the login screen
      } finally {
        setBooting(false);
      }
    })();
  }, [mergeUser, loadRemote]);

  // Step 1 of sign in: password. The OTP step finishes it (verifyLogin).
  const login = useCallback(
    async (params) => {
      const res = await auth.login(params);
      if (res.user) {
        // no OTP step (2FA off on the server): signed in already
        setUser(res.user);
        if (!USE_MOCK_ACCOUNT && res.user.role === 'staff') profile.load().then(mergeUser).catch(() => {});
      }
      return res;
    },
    [mergeUser]
  );

  const verifyLogin = useCallback(async (params) => {
    const u = await auth.verifyLoginOtp(params);
    setUser(u);
    if (!USE_MOCK_ACCOUNT && u.role === 'staff') profile.load().then(mergeUser).catch(() => {});
    return u;
  }, [mergeUser]);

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

  // Save to the backend and then update the state
  const updateProfile = useCallback(
    async (patch) => {
      await profile.save(patch, user?.id);
      patchLocal(patch);
    },
    [patchLocal, user?.id]
  );

  const refreshProfile = useCallback(async () => {
    if (USE_MOCK_ACCOUNT) return;
    await loadRemote();
  }, [loadRemote]);

  const value = useMemo(
    () => ({ user, booting, login, verifyLogin, register, logout, updateProfile, patchLocal, refreshProfile }),
    [user, booting, login, verifyLogin, register, logout, updateProfile, patchLocal, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
