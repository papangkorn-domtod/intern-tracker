import { Navigate } from "react-router";
import type { ReactNode } from "react";
import { getRole } from "../auth";

type Props = {
  children: ReactNode;
  role?: string;
};

export default function ProtectedRoute({ children, role }: Props) {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" replace />;
  if (role && getRole() !== role) return <Navigate to="/" replace />
  return children;
}