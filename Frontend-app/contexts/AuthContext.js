import React, { createContext, useContext, useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { loginRequest, logoutRequest, getProfile, clearAuthTokens, completeAuthWipe } from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const refreshProfile = async () => {
    try {
      const res = await getProfile();
      setUser(res.data);
      return res.data;
    } catch (err) {
      setUser(null);
      throw err;
    }
  };

  useEffect(() => {
    (async () => {
      try {
        // Try to hydrate profile on startup.
        // If access token exists this will succeed.
        // If access is missing/expired but refresh exists, the client interceptor will
        // perform a refresh and retry the request.
        await refreshProfile();
      } catch (e) {
        // If refresh fails (or no tokens), ensure tokens are cleared and user is null.
        try {
          await clearAuthTokens();
        } catch (_) {}
        setUser(null);
      } finally {
        setLoadingAuth(false);
      }
    })();
  }, []);

  const login = async ({ username, password }) => {
    const tokens = await loginRequest(username, password);
    // loginRequest stores tokens; now hydrate profile
    await refreshProfile();
    return tokens;
  };

  const logout = async () => {
    await logoutRequest();
    setUser(null);
  };

  const wipeAllAuthData = async () => {
    console.log("🧹 Wiping all auth data from context...");
    await completeAuthWipe();
    setUser(null);
    console.log("✅ All auth data wiped from context");
  };

  return (
    <AuthContext.Provider value={{ user, loadingAuth, login, logout, refreshProfile, wipeAllAuthData }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export default AuthContext;