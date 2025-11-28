import React, { createContext, useContext, useEffect, useState } from "react";
import api, { setAuthToken } from "../app/lib/api";
import * as SecureStore from "expo-secure-store";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    (async () => {
      // restore token & profile if present
      const token = await SecureStore.getItemAsync("authToken");
      if (token) {
        try {
          // set default header for this session
          await setAuthToken(token);
          // try fetch profile
          const resp = await api.get("/api/users/me/").catch(() => null);
          if (resp?.data) setUser(resp.data);
        } catch (e) {
          // token is invalid or profile fetch failed
          await setAuthToken(null);
          setUser(null);
        }
      }
      setLoadingAuth(false);
    })();
  }, []);

  async function login({ username, password }) {
    // adjust endpoint to match backend auth (this tries common endpoints)
    const endpoints = ["/api/auth/token/", "/api/token/", "/api/auth/login/"];
    let resp = null;
    for (const ep of endpoints) {
      try {
        resp = await api.post(ep, { username, password });
        if (resp && resp.data) break;
      } catch (e) {
        // try next
      }
    }
    if (!resp || !resp.data) {
      throw new Error("Login failed: check credentials / backend endpoint");
    }

    // support both simple { token } and { access, refresh }
    const token = resp.data.access || resp.data.token || resp.data.auth_token;
    if (!token) {
      throw new Error("No token returned from server");
    }

    await setAuthToken(token);
    // fetch profile
    const profileResp = await api.get("/api/users/me/").catch(() => null);
    if (profileResp?.data) setUser(profileResp.data);

    return { token, user: profileResp?.data || null };
  }

  async function logout() {
    await setAuthToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loadingAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export default AuthContext;