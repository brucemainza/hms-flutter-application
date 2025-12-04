import React, { createContext, useContext, useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { loginRequest, logoutRequest, getProfile } from "../app/lib/api";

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
        const access = await SecureStore.getItemAsync("accessToken");
        if (access) {
          await refreshProfile();
        }
      } catch (e) {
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

  return (
    <AuthContext.Provider value={{ user, loadingAuth, login, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export default AuthContext;