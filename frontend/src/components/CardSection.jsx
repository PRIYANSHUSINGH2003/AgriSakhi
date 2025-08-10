import React from 'react';

export default function CardSection({ title, children, className = '' }) {
  return (
    <div className={`bg-green-50/60 rounded-xl border border-green-100 p-4 mb-2 shadow-sm ${className}`}>
      {title && <div className="font-bold text-green-700 mb-2 text-base">{title}</div>}
      {children}
    </div>
  );
}
