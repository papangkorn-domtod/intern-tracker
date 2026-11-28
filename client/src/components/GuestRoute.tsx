import { Navigate } from "react-router";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export default function GuestRoute({ children }: Props) {
  const token = localStorage.getItem("token");
  if (token) return <Navigate to="/" replace />;
  return children;
}