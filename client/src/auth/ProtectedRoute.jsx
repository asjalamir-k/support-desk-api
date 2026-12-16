import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "./AuthContext.jsx";

// Wraps every page that needs a logged-in user.
// This only protects the UI: the backend still checks the token on every request.
const ProtectedRoute = () => {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return <p className="container muted">Loading…</p>;
  }

  if (!user) {
    // Remember where they wanted to go, so login can send them back there.
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
};

export { ProtectedRoute };
