import { useState, useCallback, useMemo } from "react";
import { authAPI } from "../api/auth";
import { AuthContext } from "./AuthContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("auth_user");
    return saved ? JSON.parse(saved) : null;
  });

  const token = localStorage.getItem("auth_token");
  const [isLoading, setIsLoading] = useState(!!(token && !user));

  // Initialize auth if needed
  useState(() => {
    if (token && !user) {
      authAPI
        .me()
        .then((res) => {
          setUser(res.data.user);
          localStorage.setItem("auth_user", JSON.stringify(res.data.user));
        })
        .catch(() => {
          localStorage.removeItem("auth_token");
          localStorage.removeItem("auth_user");
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  });

  const login = useCallback(async (email, password) => {
    const response = await authAPI.login({ email, password });
    const { token: newToken, user: userData } = response.data;

    localStorage.setItem("auth_token", newToken);
    localStorage.setItem("auth_user", JSON.stringify(userData));
    setUser(userData);

    return userData;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } finally {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
      isAdmin: user?.role === "admin",
      isAgent: user?.role === "agent",
      isLoading,
    }),
    [user, login, logout, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
