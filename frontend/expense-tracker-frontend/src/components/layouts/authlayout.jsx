import React from 'react';
import statsimg from '../../assets/images/statsimg.jpg'; // ✅ update with actual image name
import { LuTrendingUpDown } from 'react-icons/lu';

const AuthLayout = ({ children }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 h-screen overflow-hidden">
      {/* Left Side - Form (50% width, full height, centered content) */}
      <div className="flex flex-col justify-center items-center px-8 md:px-16 bg-white">
        <h2 className="text-4xl font-bold text-purple-400">Money Tracker</h2>
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>

      {/* Right Side - Visuals (50% width, full height, dynamic & interactive) */}
      <div className="relative flex justify-center items-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 overflow-hidden">
        {/* Background decorative shapes */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-72 h-72 bg-blue-300 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-300 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-300 rounded-full blur-3xl animate-ping"></div>
        </div>

        {/* Stats Card - Floating & Interactive */}
        <div className="relative z-20 transform transition-all duration-500 hover:scale-105 hover:shadow-2xl">
          <StatsInfoCard
            icon={<LuTrendingUpDown className="w-7 h-7 text-white" />}
            label="Track Your Income & Expenses"
            value="430,000"
            color="bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xl"
          />
        </div>

        {/* Main Image - Bottom right, responsive & contained */}
        <img
          src={statsimg}
          alt="Stats Dashboard"
          className="absolute bottom-0 right-0 w-full max-w-md md:max-w-lg lg:max-w-xl object-contain drop-shadow-2xl z-10"
        />
      </div>
    </div>
  );
};

export default AuthLayout;

// Reusable Stats Card Component
const StatsInfoCard = ({ icon, label, value, color }) => {
  return (
    <div className={`p-6 rounded-2xl ${color} backdrop-blur-sm border border-white/20`}>
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-white/20 rounded-lg">{icon}</div>
        <div>
          <h6 className="text-sm md:text-base font-semibold opacity-90">{label}</h6>
          <span className="text-2xl md:text-3xl font-bold">${value}</span>
        </div>
      </div>
    </div>
  );
};