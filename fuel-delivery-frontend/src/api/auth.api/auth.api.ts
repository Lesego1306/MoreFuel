import { http } from "../client";

export type UserRole = "ADMIN" | "DRIVER" | "USER";

export async function login(email: string, password: string) {
  return http.post("/auth/login", { email, password });
}

export async function register(email: string, password: string) {
  return http.post("/auth/register", { email, password });
}

export async function verifyToken(): Promise<{
  valid: boolean;
  role?: UserRole;
}> {
  const response = await http.get("/auth/verify");
  return response.data;
}
