import { Navigate, Outlet, useLocation } from "react-router";

function ProtectedRoute({ user }) {
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (user.role !== "STANDARD" && user.role !== "PREMIUM") {
    return <p role="alert">Your account does not have access to the studio.</p>;
  }

  return <Outlet />;
}

export default ProtectedRoute;
