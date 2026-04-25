import { api } from "../api";
import type { UserRole } from "../api";

export async function getSession(): Promise<{
  authenticated: boolean;
  role: UserRole | null;
}> {
  const token = localStorage.getItem("token");

  if (!token) {
    return { authenticated: false, role: null };
  }

  try {
    const { valid, role } = await api.auth.verifyToken();
    const storedRoleRaw = localStorage.getItem("role");
    const storedRole =
      storedRoleRaw === "ADMIN" || storedRoleRaw === "DRIVER" || storedRoleRaw === "USER"
        ? storedRoleRaw
        : null;

    return {
      authenticated: valid,
      role: valid ? role ?? storedRole ?? null : null,
    };
  } catch {
    localStorage.removeItem("token");
    return { authenticated: false, role: null };
  }
}

export function clearSession(): void {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
}
