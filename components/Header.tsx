import React from 'react';

export const Header: React.FC = () => {
  return (
    <div className="bg-white/80 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex justify-between items-center border-b border-pink-100">
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-rose-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-md">
          S
        </div>
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-700 to-purple-800">
          SheShield
        </h1>
      </div>
      <div className="flex space-x-3">
        <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse mt-2"></div>
        <span className="text-xs font-semibold text-gray-500 mt-1.5">Protected</span>
      </div>
    </div>
  );
};
