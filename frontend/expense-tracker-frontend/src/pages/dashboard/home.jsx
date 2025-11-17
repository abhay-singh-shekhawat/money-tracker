// pages/dashboard/home.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosinstance";
import { API_PATHS } from "../../utils/apiPath";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import { format } from "date-fns";
import { toast } from "react-hot-toast";

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
  const fetch = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/api/v1/dashboard");
      setData(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("AccessToken");
        navigate("/auth/login");
      } else {
        toast.error("Failed to load");
      }
    } finally {
      setLoading(false);
    }
  };
  fetch();
}, []);

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!data) return null;

  const {
    totalBalance,
    totalIncome,
    totalExpense,
    last30DayExpense,
    last60DayIncome,
    recentTransaction
  } = data;

  // 60-Day Income Chart (Monthly)
  const income60Chart = last60DayIncome.transaction
    .reduce((acc, i) => {
      const month = format(new Date(i.date), "MMM");
      const existing = acc.find(x => x.name === month);
      if (existing) existing.value += i.amount;
      else acc.push({ name: month, value: i.amount });
      return acc;
    }, [])
    .slice(-6);

  // 30-Day Expense Chart (Monthly)
  const expense30Chart = last30DayExpense.transaction
    .reduce((acc, e) => {
      const month = format(new Date(e.date), "MMM");
      const existing = acc.find(x => x.name === month);
      if (existing) existing.value += e.amount;
      else acc.push({ name: month, value: e.amount });
      return acc;
    }, [])
    .slice(-6);

  // Pie Chart: Income vs Expense
  const pieData = [
    { name: "Income", value: totalIncome, color: "#10b981" },
    { name: "Expense", value: totalExpense, color: "#ef4444" }
  ];

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Financial Dashboard</h1>
        <p className="text-gray-600">Track your income, expenses, and savings</p>
      </div>

      {/* MAIN SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-5 rounded-xl border border-green-200">
          <p className="text-sm text-green-700 font-medium">Total Income</p>
          <p className="text-2xl font-bold text-green-800">${totalIncome.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-red-100 p-5 rounded-xl border border-red-200">
          <p className="text-sm text-red-700 font-medium">Total Expense</p>
          <p className="text-2xl font-bold text-red-800">${totalExpense.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-5 rounded-xl border border-blue-200">
          <p className="text-sm text-blue-700 font-medium">Current Balance</p>
          <p className={`text-2xl font-bold ${totalBalance >= 0 ? 'text-blue-800' : 'text-red-800'}`}>
            ${Math.abs(totalBalance).toLocaleString()}
            {totalBalance < 0 && <span className="text-sm ml-1">(Deficit)</span>}
          </p>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-5 rounded-xl border border-purple-200">
          <p className="text-sm text-purple-700 font-medium">Recent Transactions</p>
          <p className="text-2xl font-bold text-purple-800">{recentTransaction.length}</p>
        </div>
      </div>

      {/* CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 60-Day Income Trend */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Last 60 Days Income</h3>
          {income60Chart.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={income60Chart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fill: "#666" }} />
                <YAxis tick={{ fill: "#666" }} />
                <Tooltip
                  contentStyle={{ background: "#fff", border: "1px solid #ddd", borderRadius: "8px" }}
                  formatter={(v) => `$${v.toLocaleString()}`}
                />
                <Bar dataKey="value" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              No income in last 60 days
            </div>
          )}
        </div>

        {/* 30-Day Expense Trend */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Last 30 Days Expense</h3>
          {expense30Chart.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={expense30Chart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fill: "#666" }} />
                <YAxis tick={{ fill: "#666" }} />
                <Tooltip
                  contentStyle={{ background: "#fff", border: "1px solid #ddd", borderRadius: "8px" }}
                  formatter={(v) => `$${v.toLocaleString()}`}
                />
                <Bar dataKey="value" fill="#ef4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              No expense in last 30 days
            </div>
          )}
        </div>
      </div>

      {/* BALANCE PIE + RECENT TRANSACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Income vs Expense</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              >
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `$${v.toLocaleString()}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <div className="text-center mt-4">
            <p className="text-2xl font-bold text-blue-700">${totalBalance.toLocaleString()}</p>
            <p className="text-sm text-gray-600">Current Balance</p>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Recent Transactions</h3>
            <button
              onClick={() => setShowAllTransactions(true)}
              className="text-sm text-blue-600 hover:underline font-medium"
            >
              See All
            </button>
          </div>

          {/* Compact List (Default 5) */}
          <div className="space-y-3">
            {recentTransaction.slice(0, 5).map((t, i) => {
              const isIncome = "source" in t;
              const title = isIncome ? t.source : t.category;
              const amount = isIncome ? t.amount : -t.amount;
              return (
                <div
                  key={i}
                  className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs ${
                      isIncome ? "bg-green-500" : "bg-red-500"
                    }`}>
                      {isIncome ? "I" : "E"}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800 capitalize">{title}</p>
                      <p className="text-xs text-gray-500">
                        {format(new Date(t.date), "dd MMM yyyy")}
                      </p>
                    </div>
                  </div>
                  <p className={`font-bold ${isIncome ? "text-green-600" : "text-red-600"}`}>
                    {isIncome ? "+" : "-"}${Math.abs(amount).toLocaleString()}
                  </p>
                </div>
              );
            })}
          </div>

          {/* SEE ALL MODAL */}
          {showAllTransactions && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-xl w-full max-w-2xl max-h-[80vh] overflow-hidden shadow-2xl">
                <div className="flex justify-between items-center p-5 border-b">
                  <h3 className="text-xl font-bold text-gray-800">All Transactions</h3>
                  <button
                    onClick={() => setShowAllTransactions(false)}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    ×
                  </button>
                </div>
                <div className="p-5 overflow-y-auto max-h-[60vh]">
                  {recentTransaction.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">No transactions yet</p>
                  ) : (
                    <div className="space-y-3">
                      {[...recentTransaction]
                        .sort((a, b) => new Date(b.date) - new Date(a.date))
                        .map((t, i) => {
                          const isIncome = "source" in t;
                          const title = isIncome ? t.source : t.category;
                          const amount = isIncome ? t.amount : -t.amount;
                          return (
                            <div
                              key={i}
                              className={`flex justify-between items-center p-4 rounded-lg border ${
                                isIncome
                                  ? "bg-green-50 border-green-200"
                                  : "bg-red-50 border-red-200"
                              }`}
                            >
                              <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                                  isIncome ? "bg-green-600" : "bg-red-600"
                                }`}>
                                  {isIncome ? "I" : "E"}
                                </div>
                                <div>
                                  <p className="font-semibold text-gray-800 capitalize">{title}</p>
                                  <p className="text-sm text-gray-600">
                                    {format(new Date(t.date), "dd MMM yyyy, h:mm a")}
                                  </p>
                                </div>
                              </div>
                              <p className={`text-lg font-bold ${isIncome ? "text-green-700" : "text-red-700"}`}>
                                {isIncome ? "+" : "-"}${Math.abs(amount).toLocaleString()}
                              </p>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
                <div className="p-4 border-t bg-gray-50 text-center">
                  <button
                    onClick={() => setShowAllTransactions(false)}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;