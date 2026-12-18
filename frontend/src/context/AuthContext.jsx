
import {
  useEffect,
  useState,
  useCallback,
} from "react";

import { jwtDecode } from "jwt-decode";
import AuthContext from "./AuthContext";
import { clearUserCache } from "../utils/pwaCache";

// Validate saved session on application startup
function getInitialSession() {
  const token = localStorage.getItem("token");
  const savedUser = localStorage.getItem("user");

  if (!token || !savedUser) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return null;
  }

  try {
    const user = JSON.parse(savedUser);
    const decodedToken = jwtDecode(token);

    if (
      !user ||
      !decodedToken.exp ||
      decodedToken.exp * 1000 <= Date.now()
    ) {
      throw new Error("Invalid or expired token");
    }

    return {
      token,
      user,
      expiresAt: decodedToken.exp * 1000,
    };
  } catch {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(getInitialSession);

  const login = (token, userData) => {
    clearUserCache(); // US-021: start with no saved data from a previous user
    const decodedToken = jwtDecode(token);

    if (
      !decodedToken.exp ||
      decodedToken.exp * 1000 <= Date.now()
    ) {
      throw new Error("Invalid or expired token");
    }

    const newSession = {
      token,
      user: userData,
      expiresAt: decodedToken.exp * 1000,
    };

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));

    setSession(newSession);
  };

 const logout = useCallback(() => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  // Clear cached API data for the next user
  if ("caches" in window) {
    caches.delete("api-get").catch((error) => {
      console.error("Failed to clear API cache:", error);
    });
  }

  setSession(null);
}, []);

  // Automatically logout when JWT expires
  useEffect(() => {
    if (!session) return;

    const remainingTime = session.expiresAt - Date.now();

    const timer = setTimeout(() => {
      logout();
      window.location.replace("/login");
    }, Math.max(remainingTime, 0));

    return () => clearTimeout(timer);
  }, [session, logout]);

  const value = {
    user: session?.user || null,
    token: session?.token || null,
    isAuthenticated: Boolean(session),
    role: session?.user?.role?.toLowerCase() || null,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
