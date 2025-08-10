import React from 'react';

export default function Section({ title, icon, children, className = '', bg = 'white', center = false }) {
  const bgMap = {
    white: 'bg-white',
    green: 'bg-gradient-to-r from-green-100 to-green-200',
    hero: 'bg-gradient-to-r from-green-400 to-green-600',
    gray: 'bg-gray-50',
  };
  return (
    <section className={`rounded-2xl shadow-lg p-8 mb-8 ${bgMap[bg] || ''} ${className}`}>
      <div className={`flex items-center ${center ? 'justify-center text-center' : ''} mb-4`}>
        {icon && <span className="mr-3 text-3xl">{icon}</span>}
        <h2 className="text-2xl md:text-3xl font-extrabold text-green-700 tracking-tight drop-shadow-lg">{title}</h2>
      </div>
      <div className={center ? 'text-center' : ''}>
        {children}
      </div>
    </section>
  );
}
