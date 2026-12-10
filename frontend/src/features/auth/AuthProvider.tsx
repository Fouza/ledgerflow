import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "./auth.types";
import * as storage from "./auth.storage";
import { apiClient, setSessionExpiredHandler } from "@/shared/api/client";

interface LoginResponse {
  token: string;
  user: User;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginAsDemo: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => storage.getUser());
  const [token, setToken] = useState<string | null>(() => storage.getToken());

  const startSession = useCallback((session: LoginResponse) => {
    storage.setToken(session.token);
    storage.setUser(session.user);
    setToken(session.token);
    setUser(session.user);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      startSession(
        await apiClient<LoginResponse>("auth/login", {
          method: "POST",
          body: { email, password },
        })
      );
    },
    [startSession]
  );

  const loginAsDemo = useCallback(async () => {
    startSession(await apiClient<LoginResponse>("auth/demo", { method: "POST" }));
  }, [startSession]);

  const logout = useCallback(() => {
    storage.clearToken();
    storage.clearUser();
    setToken(null);
    setUser(null);
  }, []);

  // RequireAuth sends the user back to the login page once the session is cleared.
  useEffect(() => {
    setSessionExpiredHandler(logout);
    return () => setSessionExpiredHandler(null);
  }, [logout]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      login,
      loginAsDemo,
      logout,
    }),
    [user, token, login, loginAsDemo, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
