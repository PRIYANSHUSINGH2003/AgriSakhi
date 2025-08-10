import React from 'react';

export default function StatCard({ value, label, icon, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center text-center transition hover:shadow-2xl ${className}`}>
      {icon && <span className="mb-2 text-3xl text-green-500">{icon}</span>}
      <div className="text-3xl font-extrabold text-green-700 mb-1">{value}</div>
      <div className="text-base text-gray-600">{label}</div>
    </div>
  );
}
