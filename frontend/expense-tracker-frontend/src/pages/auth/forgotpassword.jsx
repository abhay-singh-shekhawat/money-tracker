// pages/auth/ForgotPassword.jsx
import { useState } from "react";
import axiosInstance from "../../utils/axiosinstance";
import { API_PATHS } from "../../utils/apiPath";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import Authlayout from "../../components/layouts/authlayout";
import Input from "../../components/inputs/input";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1); // 1 = email, 2 = otp
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email.trim()) return toast.error("Enter your email");

    setLoading(true);
    try {
      await axiosInstance.post(API_PATHS.AUTH.FORGOT_PASSWORD, { email });
      toast.success("OTP sent to your email!");
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpLogin = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) return toast.error("Enter 6-digit OTP");

    setLoading(true);
    try {
      const res = await axiosInstance.post(API_PATHS.AUTH.OTP_LOGIN, {
        email,
        Otp: otp, // Match your backend (capital OTP)
      });

      localStorage.setItem("AccessToken", res.data.AccessToken);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      toast.success("Logged in successfully!");
      navigate("/dashboard/home", { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Authlayout>
      <div className="w-full max-w-md mx-auto">
        <h2 className="text-2xl font-bold text-center mb-6">
          {step === 1 ? "Login with OTP" : "Enter OTP"}
        </h2>

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <Input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full"
                required
              />
            </div>

            {/* EXACT SAME BUTTON AS LOGIN/SIGNUP */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-purple-900 hover:bg-purple-500 text-white font-medium rounded-md transition duration-200 disabled:opacity-70"
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtpLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Enter 6-digit OTP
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

            {/* SAME PURPLE BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-purple-900 hover:bg-purple-500 text-white font-medium rounded-md transition duration-200 disabled:opacity-70"
            >
              {loading ? "Verifying..." : "Login with OTP"}
            </button>
          </form>
        )}

        {/* Back Link */}
        <div className="mt-6 text-center">
          <button
            onClick={() => setStep(1)}
            className="text-purple-600 hover:underline text-sm font-medium"
          >
            ← Change Email
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-gray-600">
          <button
            onClick={() => navigate("/auth/login")}
            className="text-purple-600 hover:underline font-medium"
          >
            ← Back to Login
          </button>
        </p>
      </div>
    </Authlayout>
  );
};

export default ForgotPassword;