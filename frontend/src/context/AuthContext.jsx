import { createContext, useContext, useEffect, useMemo, useState } from "react";

import api, { AUTH_TOKEN_KEY } from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("authUser");

    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSession = async () => {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);

      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      try {
        const { data } = await api.get("/auth/me");
        localStorage.setItem("authUser", JSON.stringify(data));
        setUser(data);
      } catch (_error) {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem("authUser");
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadSession();
  }, []);

  const login = async (credentials) => {
    const { data } = await api.post("/auth/login", credentials);
    const nextUser = {
      _id: data._id,
      name: data.name,
      email: data.email
    };

    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    localStorage.setItem("authUser", JSON.stringify(nextUser));
    setUser(nextUser);

    return nextUser;
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    const nextUser = {
      _id: data._id,
      name: data.name,
      email: data.email
    };

    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    localStorage.setItem("authUser", JSON.stringify(nextUser));
    setUser(nextUser);

    return nextUser;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem("authUser");
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      isLoading,
      login,
      register,
      logout,
      setUser
    }),
    [isLoading, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
};
