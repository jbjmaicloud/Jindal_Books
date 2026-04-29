import { Navigate } from "react-router-dom";

const AdminProtectedRoute = ({ children }) => {

  const adminId = sessionStorage.getItem("adminId");

  if (!adminId) {
    return <Navigate to="/user-login" replace />;
  }

  return children;
};

export default AdminProtectedRoute;