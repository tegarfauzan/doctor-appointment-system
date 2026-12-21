import { useState, useEffect } from "react";
import { AuthProviderProps, User } from "../types/types";
import { authService } from "../api/authService";
import { AuthContext } from "../context/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import { isPublicPath } from "../api/axiosConfig";

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [initialized, setInitialized] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isPublic = isPublicPath(location.pathname);
  const loading = !isPublic && !initialized;

  useEffect(() => {
    if (isPublic || initialized) {
      return;
    }

    let cancelled = false;

    const initializeUser = async () => {
      try {
        const userData = await authService.fetchUser();
        if (!cancelled) {
          setUser(userData ?? null);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setInitialized(true);
        }
      }
    };

    initializeUser();

    return () => {
      cancelled = true;
    };
  }, [isPublic, initialized]);

  const login = async (email: string, password: string) => {
    try {
      const userData = await authService.login(email, password);
      setUser(userData);
      setInitialized(true);
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setUser(null);
      navigate("/admin/login", { replace: true });
    } catch (error) {
      console.error("Logout failed", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
