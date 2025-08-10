import React from 'react';

const InfoRow = ({ label, value, icon }) => (
  <div className="flex items-center gap-2 text-sm mb-1">
    {icon && <span className="text-green-500">{icon}</span>}
    <span className="font-medium text-green-800">{label}:</span>
    <span className="text-green-700">{value}</span>
  </div>
);

export default InfoRow;
