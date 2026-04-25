import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useSession } from "../hooks/useSession";

export default function PrivateRoute({ children }: { children: ReactNode }) {
  const { authenticated, loading } = useSession();

  if (loading) return <div>Checking session...</div>;
  if (!authenticated) return <Navigate to="/" replace />;

  return children;
}
