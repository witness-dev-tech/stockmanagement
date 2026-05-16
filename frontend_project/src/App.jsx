import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";

// Component Imports
import Register from "./components/Register";
import Login from "./components/Login";
import Navbar from "./components/Navbar";
import Stockin from "./components/Stockin";
import Stockout from "./components/Stockout";
import Dashboard from "./components/Dashboard";
import Reports from "./components/Reports";
import Sparepart from "./components/Sparepart";
import ProtectedRoute from "./components/ProtectedRoute"; // 🌟 FIXED: Cased 'R' to match your ProtectedRoute file
import NotFound from "./components/NotFound";

function App() {
  // 1. Reactive State for Authentication
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("authToken"));

  // 2. Sync state if localStorage changes (e.g., from another tab or login/logout interceptor)
  useEffect(() => {
    const checkAuth = () => {
      setIsLoggedIn(!!localStorage.getItem("authToken"));
    };

    // Fired globally across tabs, and custom-triggered within the same window if needed
    window.addEventListener("storage", checkAuth);
    return () => window.removeEventListener("storage", checkAuth);
  }, []);

  return (
    <BrowserRouter>
      {/* NAVBAR LOGIC:
          We pass setIsLoggedIn to the Navbar so the "Logout" button 
          can update the app state immediately.
      */}
      {isLoggedIn && <Navbar setIsLoggedIn={setIsLoggedIn} />}

      <Routes>
        {/* PUBLIC ROUTES */}
        <Route 
          path="/" 
          element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <Login setIsLoggedIn={setIsLoggedIn} />} 
        />
        <Route 
          path="/register" 
          element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <Register />} 
        />

        {/* PROTECTED ROUTES */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stockin"
          element={
            <ProtectedRoute>
              <Stockin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stockout"
          element={
            <ProtectedRoute>
              <Stockout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sparepart"
          element={
            <ProtectedRoute>
              <Sparepart />
            </ProtectedRoute>
          }
        />

        {/* CATCH-ALL: 404 Page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;