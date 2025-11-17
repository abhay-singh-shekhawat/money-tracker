// pages/auth/signin.jsx
import React, { useContext, useState } from 'react';
import Authlayout from '../../components/layouts/authlayout';
import Input from '../../components/inputs/input';
import { validateEmail } from '../../utils/helper';
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from '../../context/usercontext';
import axiosInstance from '../../utils/axiosinstance';
import { API_PATHS } from '../../utils/apiPath';
import { toast } from "react-hot-toast";

const Signin = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { updateUser } = useContext(UserContext);

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError("");

    if (!fullName.trim()) return setError("Full name is required");
    if (!email.trim()) return setError("Email is required");
    if (!validateEmail(email)) return setError("Please enter a valid email");
    if (!password) return setError("Password is required");
    if (password.length < 6) return setError("Password must be at least 6 characters");

    try {
      await axiosInstance.post(API_PATHS.AUTH.SIGNUP, {
        fullName,
        email: email.toLowerCase(),
        password
      });

      toast.success("OTP sent to your email!");

      // ONLY CHANGE: REDIRECT TO OTP PAGE WITH EMAIL
      navigate("/auth/verify-otp", { 
        state: { email: email.toLowerCase() } 
      });

    } catch (err) {
      setError(err.response?.data?.message || "Signup failed");
    }
  };

  return (
    <Authlayout>
      <div className="w-full max-w-md mx-auto">
        <h2 className="text-2xl font-bold text-center mb-6">Create Account</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSignUp} className="space-y-5">
          {/* Full Name */}
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <Input
              id="fullName"
              type="text"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Submit Button - YOUR ORIGINAL STYLE */}
          <button
            type="submit"
            className="w-full py-3 px-4 bg-purple-900 hover:bg-purple-500 text-white font-medium rounded-md transition duration-200"
          >
            Sign Up
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link to="/auth/login" className="text-blue-600 hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </Authlayout>
  );
};

export default Signin;