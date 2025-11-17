import React, { use, useContext, useState } from 'react';
import Authlayout from '../../components/layouts/authlayout';
import Input from '../../components/inputs/input';
import { validateEmail } from '../../utils/helper';
import axiosInstance from '../../utils/axiosinstance';
import { API_PATHS } from '../../utils/apiPath';
import { UserContext } from '../../context/usercontext';
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const {updateUser} = useContext(UserContext)

  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Reset error

    if (!email) {
      setError('Please enter your email.');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError(''); 

    // Success — proceed to login
    console.log('Login successful:', { email, password });
    // Add API call here later

    try {
      const response = await axiosInstance.post(API_PATHS.AUTH.LOGIN,{
        email,
        password
      });
      const {AccessToken , user } = response.data
      if(AccessToken){
        localStorage.setItem("AccessToken",AccessToken)
        updateUser(user)
        navigate("/dashboard");
      }
    } catch (err) {
      console.log("FULL ERROR:", err); // ADD THIS LINE
      setError(err.response?.data?.message || "Network error");
    }
  };

  return (
    <Authlayout>
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">Welcome Back</h2>
          <p className="mt-2 text-sm text-gray-600">
            Please enter your details to login
          </p>
        </div>

        {/* Display Error */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
            {error}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {/* Email */}
          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {/* Password */}
          <Input
            label="Password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />


      {/* Remember + Forgot */}
        <div className="flex items-center justify-between">
        <label className="flex items-center text-sm">
        <input type="checkbox" className="h-4 w-4 text-purple-600 rounded border-gray-300" />
        <span className="ml-2 text-gray-700">Remember me</span>
        </label>

      <Link  
      to="/auth/forgot-password" 
      className="text-sm text-purple-600 hover:text-purple-800 font-medium hover:underline transition"
      >
      Forgot password?
    </Link>
    </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3 bg-purple-900 text-white font-medium rounded-md hover:bg-purple-500 transition"
          >
            Log In
          </button>

          {/* Sign Up */}
          <p className="text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <a href="/auth/signin" className="text-blue-600 hover:text-blue-500 font-medium">
              Sign up
            </a>
          </p>
        </form>
      </div>
    </Authlayout>
  );
};

export default Login;