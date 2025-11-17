// App.jsx
import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-hot-toast";

// Pages
import Login from "./pages/auth/login.jsx";
import Signin from "./pages/auth/signin";
import ForgotPassword from "./pages/auth/forgotpassword.jsx";
import VerifyOtp from "./pages/auth/verifyotp.jsx";
import Home from "./pages/dashboard/home";
import Income from "./pages/dashboard/income";
import Expense from "./pages/dashboard/expense";

// Components & Context
import UserProvider from "./context/usercontext.jsx";
import Sidebar from "./components/sidebar/sidebar.jsx";

// Root Redirect
const RootRedirect = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("AccessToken");

  useEffect(() => {
    navigate(token ? "/dashboard/home" : "/auth/login", { replace: true });
  }, [token, navigate]);

  return null;
};

// Protected Route with Token Expiry Check
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("AccessToken");

  if (!token) return <Navigate to="/auth/login" replace />;

  try {
    const decoded = jwtDecode(token);
    if (decoded.exp < Date.now() / 1000) {
      localStorage.removeItem("AccessToken");
      localStorage.removeItem("user");
      toast.error("Session expired. Please login again.");
      return <Navigate to="/auth/login" replace />;
    }
  } catch {
    localStorage.removeItem("AccessToken");
    localStorage.removeItem("user");
    return <Navigate to="/auth/login" replace />;
  }

  return children;
};

// Dashboard Layout with Live IST Time & User Info
const DashboardLayout = ({ children }) => {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [currentTime, setCurrentTime] = React.useState("");

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(
        new Date().toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          dateStyle: "medium",
          timeStyle: "short",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getPageTitle = () => {
    if (location.pathname.includes("income")) return "Income";
    if (location.pathname.includes("expense")) return "Expense";
    return "Dashboard";
  };

  // Auto logout on token expiry (every 60 sec check)
  useEffect(() => {
    const checkToken = () => {
      const token = localStorage.getItem("AccessToken");
      if (!token) return;
      try {
        const decoded = jwtDecode(token);
        if (decoded.exp < Date.now() / 1000) {
          localStorage.clear();
          toast.error("Session expired");
          window.location.href = "/auth/login";
        }
      } catch {}
    };
    const interval = setInterval(checkToken, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 ml-0 md:ml-64 transition-all duration-300">
        {/* Top Bar */}
        <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 flex justify-between items-center shadow-sm">
          <h2 className="text-xl font-bold text-gray-800">{getPageTitle()}</h2>
          <div className="flex items-center gap-4 text-sm">
            <div className="text-right">
              <p className="font-semibold text-gray-800">{user.name || "User"}</p>
              <p className="text-xs text-gray-500">IN</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-gray-600">{currentTime} IST</p>
            </div>
          </div>
        </div>
        {/* Main Content */}
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
};

// Main App
const App = () => {
  return (
    <UserProvider>
      <Router>
        <Routes>
          {/* Root */}
          <Route path="/" element={<RootRedirect />} />

          {/* Auth Routes */}
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/signin" element={<Signin />} />
          <Route path="/auth/forgot-password" element={<ForgotPassword />} />
          <Route path="/auth/verify-otp" element={<VerifyOtp />} />

          {/* Protected Dashboard */}
          <Route
            path="/dashboard/*"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Routes>
                    <Route path="home" element={<Home />} />
                    <Route path="income" element={<Income />} />
                    <Route path="expense" element={<Expense />} />
                    <Route index element={<Navigate to="home" replace />} />
                  </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </UserProvider>
  );
};

export default App;