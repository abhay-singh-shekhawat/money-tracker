// pages/auth/VerifyOtp.jsx
import { useState, useEffect } from "react";
import axiosInstance from "../../utils/axiosinstance";
import { API_PATHS } from "../../utils/apiPath";
import { toast } from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import Authlayout from "../../components/layouts/authlayout";
import Input from "../../components/inputs/input";

const VerifyOtp = () => {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) return toast.error("Enter 6-digit OTP");

    setLoading(true);
    try {
      const res = await axiosInstance.post(API_PATHS.AUTH.OTP_VERIFY, {
        email,
        Otp: otp, // Match your backend exactly
      });

      localStorage.setItem("AccessToken", res.data.AccessToken);
      localStorage.setItem("user", JSON.stringify(res.data.user || {}));

      toast.success("Account verified successfully!");
      navigate("/dashboard/home", { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid or expired OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await axiosInstance.post(API_PATHS.AUTH.RESEND_OTP, { email });
      toast.success("New OTP sent to your email!");
      setCountdown(60);
    } catch (err) {
      toast.error("Failed to resend OTP");
    }
  };

  if (!email) {
    return (
      <Authlayout>
        <div className="text-center py-10">
          <p className="text-red-600 mb-4">No email found. Please sign up again.</p>
          <button
            onClick={() => navigate("/auth/signin")}
            className="text-purple-600 underline font-medium"
          >
            ← Back to Sign Up
          </button>
        </div>
      </Authlayout>
    );
  }

  return (
    <Authlayout>
      <div className="w-full max-w-md mx-auto">
        <h2 className="text-2xl font-bold text-center mb-6">Verify Your Email</h2>

        <div className="bg-gray-50 p-4 rounded-lg text-center mb-6">
          <p className="text-sm text-gray-600">
            We've sent a 6-digit code to
          </p>
          <p className="font-semibold text-purple-700 mt-1">{email}</p>
        </div>

        <form onSubmit={handleVerify} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Enter OTP
            </label>
            <Input
              type="text"
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              maxLength="6"
              className="w-full text-center text-2xl tracking-widest font-mono"
              required
            />
          </div>

          {/* EXACT SAME BUTTON AS LOGIN & SIGNIN */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-purple-900 hover:bg-purple-500 text-white font-medium rounded-md transition duration-200 disabled:opacity-70"
          >
            {loading ? "Verifying..." : "Verify & Continue"}
          </button>
        </form>

        <div className="mt-6 text-center">
          {countdown > 0 ? (
            <p className="text-sm text-gray-600">
              Resend OTP in <strong>{countdown}s</strong>
            </p>
          ) : (
            <button
              onClick={handleResend}
              className="text-purple-600 hover:underline font-medium"
            >
              Resend OTP
            </button>
          )}
        </div>

        <p className="mt-8 text-center text-sm text-gray-600">
          <button
            onClick={() => navigate("/auth/signin")}
            className="text-purple-600 hover:underline font-medium"
          >
            ← Back to Sign Up
          </button>
        </p>
      </div>
    </Authlayout>
  );
};

export default VerifyOtp;