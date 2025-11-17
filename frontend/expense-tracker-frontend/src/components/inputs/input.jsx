import React, { useState } from 'react';
import { FaRegEye, FaRegEyeSlash } from 'react-icons/fa6';

const Input = ({ value, onChange, placeholder, label, type }) => {
  const [showPassword, setShowPassword] = useState(false);

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const isPasswordField = type === 'password';

  return (
    <div>
      {/* Label */}
      <label className="text-[13px] text-slate-800">{label}</label>

      {/* Input Box Container */}
      <div className="input-box relative flex items-center">
        {/* Input Field */}
        <input
          type={isPasswordField ? (showPassword ? 'text' : 'password') : type}
          placeholder={placeholder}
          className="w-full bg-transparent outline-none pr-10 py-2 border-b border-slate-300 focus:border-indigo-500 transition-all duration-200"
          value={value}
          onChange={(e) => onChange(e)}
        />

        {/* Password Toggle Icon (Only for password type) */}
        {isPasswordField && (
          <button
            type="button"
            onClick={toggleShowPassword}
            className="absolute right-0 p-2 cursor-pointer text-slate-500 hover:text-indigo-600 transition-colors duration-200"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <FaRegEye className="w-5 h-5" />
            ) : (
              <FaRegEyeSlash className="w-5 h-5" />
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default Input;