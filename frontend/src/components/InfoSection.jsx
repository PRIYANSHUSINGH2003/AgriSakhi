import React from 'react';

export default function InfoSection({ title, icon, children, className = '' }) {
  return (
    <section className={`w-full bg-white rounded-xl border border-green-100 shadow p-6 mb-4 ${className}`}>
      <div className="flex items-center gap-2 mb-3">
        {icon && <span className="text-xl text-green-600">{icon}</span>}
        <h3 className="text-lg font-bold text-green-700">{title}</h3>
      </div>
      <div>{children}</div>
    </section>
  );
}
