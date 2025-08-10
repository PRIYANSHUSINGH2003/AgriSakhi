import React from 'react';

export default function Button({ children, color = 'green', size = 'md', className = '', ...props }) {
  const base = 'rounded-xl font-semibold transition shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2';
  const colorMap = {
    green: 'bg-gradient-to-r from-green-400 to-green-600 text-white hover:from-green-500 hover:to-green-700',
    blue: 'bg-gradient-to-r from-blue-400 to-blue-600 text-white hover:from-blue-500 hover:to-blue-700',
    gray: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    red: 'bg-gradient-to-r from-red-400 to-red-600 text-white hover:from-red-500 hover:to-red-700',
  };
  const sizeMap = {
    sm: 'px-3 py-1 text-sm',
    md: 'px-6 py-2 text-base',
    lg: 'px-8 py-3 text-lg',
  };
  return (
    <button className={`${base} ${colorMap[color]} ${sizeMap[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}
