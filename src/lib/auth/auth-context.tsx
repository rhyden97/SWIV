import * as React from "react";
import { sessionSchema, type Role, type Session } from "@/lib/contracts";
import { api, setApiRole, setApiToken } from "@/lib/api/client";
import { logger } from "@/lib/logger";

const STORAGE_KEY = "swgvi-session";

interface AuthContextValue {
  session: Session | null;
  role: Role | null;
  ready: boolean;
  login: (role: Role) => Promise<Session>;
  logout: () => void;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

function readStoredSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = sessionSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = React.useState<Session | null>(null);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    const stored = readStoredSession();
    if (stored) {
      setSession(stored);
      setApiRole(stored.rol);
      setApiToken(stored.token ?? null);
    } else {
      setApiRole(null);
      setApiToken(null);
    }
    setReady(true);
  }, []);

  const login = React.useCallback(async (role: Role) => {
    const next = await api.post("/api/auth/login", { rol: role }, sessionSchema);
    setSession(next);
    setApiRole(next.rol);
    setApiToken(next.token ?? null);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      logger.warn("No se pudo persistir la sesión demo");
    }
    return next;
  }, []);

  const logout = React.useCallback(() => {
    void api.post("/api/auth/logout", {}).catch(() => undefined);
    setSession(null);
    setApiRole(null);
    setApiToken(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // noop
    }
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({ session, role: session?.rol ?? null, ready, login, logout }),
    [session, ready, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
}
