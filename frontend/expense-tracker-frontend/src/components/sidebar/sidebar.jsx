// components/Sidebar.jsx
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("AccessToken");
    toast.success("Logged out successfully");
    navigate("/auth/login");
  };

  const menuItems = [
    { label: "Home", icon: "", path: "/dashboard/home" },
    { label: "Income", icon: "", path: "/dashboard/income" },
    { label: "Expense", icon: "", path: "/dashboard/expense" },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="w-64 bg-gray-100 text-white min-h-screen flex flex-col fixed left-0 top-0 bottom-0 z-50">
      {/* Logo */}
      <div className="p-6 pb-8 text-center">
        <h1 className="text-2xl font-bold text-purple-400">MoneyTracker</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
              isActive(item.path)
                ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md"
                : "text-gray-900 hover:bg-gray-800 hover:text-white"
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-800">
        <button
          onClick={handleLogout}
          className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-medium transition flex items-center justify-center gap-2 shadow-md"
        >
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;