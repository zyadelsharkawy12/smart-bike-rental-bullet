
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  // Redirect unauthenticated users to Login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check whether the user's role is allowed
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/stations" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
