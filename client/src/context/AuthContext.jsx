
import React, { createContext, useContext, useEffect, useState } from "react";
import { loginUser, registerUser } from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("medicare_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("medicare_token")
  );

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      localStorage.setItem("medicare_token", token);
    } else {
      localStorage.removeItem("medicare_token");
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem("medicare_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("medicare_user");
    }
  }, [user]);

  const saveAuthData = (data) => {
    setToken(data.token);
    setUser(data.user);
  };

  const login = async (credentials) => {
    setLoading(true);

    try {
      const data = await loginUser(credentials);
      saveAuthData(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);

    try {
      const data = await registerUser(userData);
      saveAuthData(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
