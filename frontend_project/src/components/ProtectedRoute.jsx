import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("authToken");
  const user = localStorage.getItem("user");
  
  // Hardened validation check: both token and user object must exist
  if (!token || !user) {
    console.warn("🔐 Protected Route: Unauthorized access attempt detected. Redirecting...");
    return <Navigate to="/" replace />;
  }
  
  return children;
}

export default ProtectedRoute;