import React from 'react';

export default function FormField({ label, children, className = '', ...props }) {
  return (
    <div className={`flex flex-col gap-1 mb-2 ${className}`} {...props}>
      {label && <label className="font-semibold text-green-700 mb-1">{label}</label>}
      {children}
    </div>
  );
}
