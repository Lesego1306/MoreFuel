import { useEffect, useState } from "react";
import { api } from "../api";
import type { UserRole } from "../api";

type SessionState = {
  authenticated: boolean;
  role: UserRole | null;
  loading: boolean;
};

function normalizeRole(role: string | null | undefined): UserRole | null {
  if (!role) return null;
  const upper = role.toUpperCase();
  if (upper === "ADMIN") return "ADMIN";
  if (upper === "DRIVER") return "DRIVER";
  if (upper === "USER" || upper === "CUSTOMER") return "USER";
  return null;
}

function roleFromToken(token: string | null): UserRole | null {
  if (!token) return null;
  if (token.startsWith("mock-token-")) {
    const parts = token.split("-");
    return normalizeRole(parts[2]);
  }
  return null;
}

export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({
    authenticated: false,
    role: null,
    loading: true,
  });

  useEffect(() => {
    let mounted = true;

    (async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        if (mounted) {
          setState({
            authenticated: false,
            role: null,
            loading: false,
          });
        }
        return;
      }

      try {
        const { valid, role } = await api.auth.verifyToken();
        const storedRole = normalizeRole(localStorage.getItem("role"));
        const tokenRole = roleFromToken(token);
        const resolvedRole = valid ? normalizeRole(role) ?? storedRole ?? tokenRole : null;

        if (mounted) {
          setState({
            authenticated: valid,
            role: resolvedRole,
            loading: false,
          });
        }
      } catch {
        localStorage.removeItem("token");

        if (mounted) {
          setState({
            authenticated: false,
            role: null,
            loading: false,
          });
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return state;
}
