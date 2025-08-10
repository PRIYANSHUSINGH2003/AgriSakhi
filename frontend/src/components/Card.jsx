import React from 'react';

const Card = ({ children, className = '' }) => (
  <div className={`bg-white/90 rounded-2xl shadow-xl border border-green-100 p-6 ${className}`}>
    {children}
  </div>
);

export default Card;
