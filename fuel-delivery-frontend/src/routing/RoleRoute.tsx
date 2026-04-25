import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useSession } from "../hooks/useSession";
import type { UserRole } from "../api";

type Props = {
  allowed: UserRole[];
  children: ReactNode;
};

export default function RoleRoute({ allowed, children }: Props) {
  const { role, loading } = useSession();

  if (loading) return <div>Checking permissions...</div>;
  if (!role || !allowed.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
