import { createContext, useState, useEffect, useCallback } from "react";
import { authAPI } from "../api/auth";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("auth_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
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
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await authAPI.login({ email, password });
    const { token, user } = response.data;

    localStorage.setItem("auth_token", token);
    localStorage.setItem("auth_user", JSON.stringify(user));
    setUser(user);

    return user;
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

  const isAdmin = user?.role === "admin";
  const isAgent = user?.role === "agent";

  return (
    <AuthContext.Provider
      value={{ user, login, logout, isAdmin, isAgent, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
}
