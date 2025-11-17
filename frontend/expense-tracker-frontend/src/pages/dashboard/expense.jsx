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

const Expense = () => {
  const [expenses, setExpenses] = useState([]);
  const [total, setTotal] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ category: "", amount: "", date: "" });
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const navigate = useNavigate();

  // FETCH ALL EXPENSES
  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(API_PATHS.EXPENSE.GET_ALL_EXPENSE);
      const data = res.data.getexpense || [];
      setExpenses(data);

      // CALCULATE TOTAL
      const sum = data.reduce((s, e) => s + e.amount, 0);
      setTotal(sum);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load expenses");
      setExpenses([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  // ADD EXPENSE
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post(API_PATHS.EXPENSE.ADD_EXPENSE, {
        category: form.category.trim(),
        amount: Number(form.amount),
        date: form.date
      });
      toast.success("Expense added!");
      setShowForm(false);
      setForm({ category: "", amount: "", date: "" });
      fetchExpenses();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add expense");
    }
  };

  // DELETE EXPENSE
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this expense?")) return;
    try {
      await axiosInstance.delete(API_PATHS.EXPENSE.DELETE_EXPENSE(id));
      toast.success("Expense deleted");
      fetchExpenses();
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  // DOWNLOAD EXCEL
  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await axiosInstance.get(API_PATHS.EXPENSE.DOWNLOAD_EXPENSE, {
        responseType: "blob"
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `expense_${format(new Date(), "yyyy-MM-dd")}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Excel downloaded!");
    } catch (err) {
      toast.error("Download failed");
    } finally {
      setDownloading(false);
    }
  };

  // CHART: MONTHLY EXPENSE
  const monthlyData = expenses
    .reduce((acc, e) => {
      const month = format(new Date(e.date), "MMM");
      const existing = acc.find(x => x.name === month);
      if (existing) existing.value += e.amount;
      else acc.push({ name: month, value: e.amount });
      return acc;
    }, [])
    .slice(-6);

  // CHART: CATEGORY-WISE PIE
  const categoryData = expenses
    .reduce((acc, e) => {
      const existing = acc.find(x => x.name === e.category);
      if (existing) existing.value += e.amount;
      else acc.push({ name: e.category, value: e.amount });
      return acc;
    }, []);

  const COLORS = ["#ef4444", "#f97316", "#f59e0b", "#eab308", "#84cc16"];

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-red-700">Expense</h1>
          <p className="text-gray-600 mt-1">
            Total: <span className="text-red-600 font-bold text-xl">${total.toLocaleString()}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowForm(true)}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition flex items-center gap-2"
          >
            Add Expense
          </button>
          <button
            onClick={handleDownload}
            disabled={downloading || expenses.length === 0}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center gap-2"
          >
            {downloading ? "Downloading..." : "Download Excel"}
          </button>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-red-50 to-red-100 p-5 rounded-xl border border-red-200">
          <p className="text-sm text-red-700 font-medium">Total Expense</p>
          <p className="text-2xl font-bold text-red-800">${total.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-5 rounded-xl border border-orange-200">
          <p className="text-sm text-orange-700 font-medium">Transactions</p>
          <p className="text-2xl font-bold text-orange-800">{expenses.length}</p>
        </div>
        <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-5 rounded-xl border border-amber-200">
          <p className="text-sm text-amber-700 font-medium">Avg per Transaction</p>
          <p className="text-2xl font-bold text-amber-800">
            ${expenses.length > 0 ? (total / expenses.length).toFixed(0) : 0}
          </p>
        </div>
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-5 rounded-xl border border-yellow-200">
          <p className="text-sm text-yellow-700 font-medium">Categories</p>
          <p className="text-2xl font-bold text-yellow-800">{categoryData.length}</p>
        </div>
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Bar Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Monthly Spending Trend</h3>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fill: "#666" }} />
                <YAxis tick={{ fill: "#666" }} />
                <Tooltip
                  contentStyle={{ background: "#fff", border: "1px solid #ddd", borderRadius: "8px" }}
                  formatter={(value) => `$${value.toLocaleString()}`}
                />
                <Bar dataKey="value" fill="#ef4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              No data for chart
            </div>
          )}
        </div>

        {/* Category Pie Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Expense by Category</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={90}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              No categories yet
            </div>
          )}
        </div>
      </div>

      {/* LIST */}
      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Recent Expenses</h3>
        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : expenses.length === 0 ? (
          <p className="text-center text-gray-500 py-12">No expenses recorded yet. Add your first!</p>
        ) : (
          <div className="space-y-3">
            {expenses.map((e) => (
              <div
                key={e._id}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-gradient-to-r from-red-50 to-rose-50 rounded-lg border border-red-100"
              >
                <div className="flex-1">
                  <p className="font-semibold text-gray-800 capitalize">{e.category}</p>
                  <p className="text-sm text-gray-600">
                    {format(new Date(e.date), "dd MMM yyyy")}
                  </p>
                </div>
                <div className="flex items-center gap-3 mt-2 sm:mt-0">
                  <p className="text-red-600 font-bold text-lg">-${e.amount.toLocaleString()}</p>
                  <button
                    onClick={() => handleDelete(e._id)}
                    className="text-red-600 hover:text-red-800 transition p-1"
                    title="Delete"
                  >
                    Trash
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ADD FORM MODAL */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-xl">
            <h3 className="text-xl font-bold mb-4 text-red-700">Add New Expense</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Category (e.g. Food, Travel)"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                required
              />
              <input
                type="number"
                placeholder="Amount"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                min="0"
                step="0.01"
                required
              />
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                required
              />
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-red-600 text-white py-2.5 rounded-lg hover:bg-red-700 transition font-medium"
                >
                  Save Expense
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setForm({ category: "", amount: "", date: "" });
                  }}
                  className="flex-1 bg-gray-200 text-gray-800 py-2.5 rounded-lg hover:bg-gray-300 transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expense;