import React from 'react';

export default function TestimonialCard({ quote, name, role, avatar, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center text-center transition hover:shadow-2xl ${className}`}>
      {avatar && <img src={avatar} alt={name} className="w-14 h-14 rounded-full mb-3 border-2 border-green-200 object-cover" />}
      <p className="text-lg italic text-gray-700 mb-2">“{quote}”</p>
      <div className="font-bold text-green-700">{name}</div>
      {role && <div className="text-sm text-green-500 mt-1">{role}</div>}
    </div>
  );
}
