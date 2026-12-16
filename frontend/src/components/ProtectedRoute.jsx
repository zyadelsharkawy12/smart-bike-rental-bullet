
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  const normalizedRole = role?.toLowerCase();

  const normalizedAllowedRoles = allowedRoles?.map((allowedRole) =>
    allowedRole.toLowerCase()
  );

  if (
    normalizedAllowedRoles &&
    !normalizedAllowedRoles.includes(normalizedRole)
  ) {
    if (normalizedRole === "admin") {
      return <Navigate to="/admin" replace />;
    }

    if (normalizedRole === "rider") {
      return <Navigate to="/stations" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
