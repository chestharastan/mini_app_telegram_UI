import { Navigate, useLocation } from "react-router-dom";
import { getAdminToken } from "../../api";

export default function RequireAdmin({ children }) {
  const location = useLocation();
  if (!getAdminToken()) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }
  return children;
}
