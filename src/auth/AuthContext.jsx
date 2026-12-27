import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";

const API = import.meta.env.VITE_API;

const AuthContext = createContext();

function readSession(token) {
  if (!token) return null;
  try {
    const user = jwtDecode(token);
    if (!Number.isFinite(user.exp) || user.exp * 1000 <= Date.now() || !user.id || !user.role) return null;
    return { token, user };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readSession(sessionStorage.getItem("token")));
  const { token = null, user = null } = session ?? {};

  const logout = useCallback(() => {
    sessionStorage.removeItem("token");
    setSession(null);
  }, []);

  useEffect(() => {
    if (!user) {
      sessionStorage.removeItem("token");
      return;
    }
    const timer = setTimeout(logout, user.exp * 1000 - Date.now());
    return () => clearTimeout(timer);
  }, [user, logout]);

  const login = async (credentials) => {
    const response = await fetch(API + "/users/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    const result = await response.text();
    if (!response.ok) throw Error(result);
    const next = readSession(result);
    if (!next) throw Error("Invalid login session. Please log in again.");
    sessionStorage.setItem("token", next.token);
    setSession(next);
    return next.user;
  };

  const value = { token, user, login, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw Error("useAuth must be used within an AuthProvider");
  return context;
}
