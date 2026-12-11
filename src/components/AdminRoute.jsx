import { Navigate, useLocation } from "react-router-dom";
import { isAdmin, isLoggedIn } from "../utils/auth";

export default function AdminRoute({ children }) {
  const location = useLocation();

  if (!isLoggedIn()) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (!isAdmin()) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
