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

const Income = () => {
  const [incomes, setIncomes] = useState([]);
  const [total, setTotal] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ source: "", amount: "", date: "" });
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const navigate = useNavigate();

  // FETCH ALL INCOMES
  const fetchIncomes = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(API_PATHS.INCOME.GET_ALL_INCOME);
      const data = res.data.getincome || [];
      setIncomes(data);

      // CALCULATE TOTAL
      const sum = data.reduce((s, i) => s + i.amount, 0);
      setTotal(sum);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load incomes");
      setIncomes([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncomes();
  }, []);

  // ADD INCOME
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post(API_PATHS.INCOME.ADD_INCOME, {
        source: form.source.trim(),
        amount: Number(form.amount),
        date: form.date
      });
      toast.success("Income added!");
      setShowForm(false);
      setForm({ source: "", amount: "", date: "" });
      fetchIncomes();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add income");
    }
  };

  // DELETE INCOME
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this income?")) return;
    try {
      await axiosInstance.delete(API_PATHS.INCOME.DELETE_INCOME(id));
      toast.success("Income deleted");
      fetchIncomes();
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  // DOWNLOAD EXCEL
  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await axiosInstance.get(API_PATHS.INCOME.DOWNLOAD_INCOME, {
        responseType: "blob"
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `income_${format(new Date(), "yyyy-MM-dd")}.xlsx`);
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

  // CHART: MONTHLY INCOME
  const monthlyData = incomes
    .reduce((acc, i) => {
      const month = format(new Date(i.date), "MMM");
      const existing = acc.find(x => x.name === month);
      if (existing) existing.value += i.amount;
      else acc.push({ name: month, value: i.amount });
      return acc;
    }, [])
    .slice(-6);

  // CHART: SOURCE-WISE PIE
  const sourceData = incomes
    .reduce((acc, i) => {
      const existing = acc.find(x => x.name === i.source);
      if (existing) existing.value += i.amount;
      else acc.push({ name: i.source, value: i.amount });
      return acc;
    }, []);

  const COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-purple-700">Income</h1>
          <p className="text-gray-600 mt-1">
            Total: <span className="text-green-600 font-bold text-xl">${total.toLocaleString()}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowForm(true)}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition flex items-center gap-2"
          >
            Add Income
          </button>
          <button
            onClick={handleDownload}
            disabled={downloading || incomes.length === 0}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center gap-2"
          >
            {downloading ? "Downloading..." : "Download Excel"}
          </button>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-5 rounded-xl border border-purple-200">
          <p className="text-sm text-purple-700 font-medium">Total Income</p>
          <p className="text-2xl font-bold text-purple-800">${total.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-5 rounded-xl border border-blue-200">
          <p className="text-sm text-blue-700 font-medium">Transactions</p>
          <p className="text-2xl font-bold text-blue-800">{incomes.length}</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-5 rounded-xl border border-green-200">
          <p className="text-sm text-green-700 font-medium">Avg per Transaction</p>
          <p className="text-2xl font-bold text-green-800">
            ${incomes.length > 0 ? (total / incomes.length).toFixed(0) : 0}
          </p>
        </div>
        <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-5 rounded-xl border border-amber-200">
          <p className="text-sm text-amber-700 font-medium">Sources</p>
          <p className="text-2xl font-bold text-amber-800">{sourceData.length}</p>
        </div>
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Bar Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Monthly Income Trend</h3>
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
                <Bar dataKey="value" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              No data for chart
            </div>
          )}
        </div>

        {/* Source Pie Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Income by Source</h3>
          {sourceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={sourceData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={90}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {sourceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              No sources yet
            </div>
          )}
        </div>
      </div>

      {/* LIST */}
      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Recent Incomes</h3>
        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : incomes.length === 0 ? (
          <p className="text-center text-gray-500 py-12">No income recorded yet. Add your first!</p>
        ) : (
          <div className="space-y-3">
            {incomes.map((i) => (
              <div
                key={i._id}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100"
              >
                <div className="flex-1">
                  <p className="font-semibold text-gray-800 capitalize">{i.source}</p>
                  <p className="text-sm text-gray-600">
                    {format(new Date(i.date), "dd MMM yyyy")}
                  </p>
                </div>
                <div className="flex items-center gap-3 mt-2 sm:mt-0">
                  <p className="text-green-600 font-bold text-lg">+${i.amount.toLocaleString()}</p>
                  <button
                    onClick={() => handleDelete(i._id)}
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
            <h3 className="text-xl font-bold mb-4 text-purple-700">Add New Income</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Source (e.g. Salary, Freelance)"
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                required
              />
              <input
                type="number"
                placeholder="Amount"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                min="0"
                step="0.01"
                required
              />
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                required
              />
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-purple-600 text-white py-2.5 rounded-lg hover:bg-purle-700 transition font-medium"
                >
                  Save Income
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setForm({ source: "", amount: "", date: "" });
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

export default Income;