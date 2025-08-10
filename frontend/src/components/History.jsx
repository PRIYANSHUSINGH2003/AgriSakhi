import React from 'react';
import Button from './Button';

const History = ({ items, onSelect }) => {
  if (!items.length) return null;
  return (
    <div className="max-w-md mx-auto mt-8 bg-white rounded-xl shadow border border-green-100 p-4">
      <h3 className="text-green-700 font-bold mb-2 text-lg">Recent Questions</h3>
      <ul className="space-y-2">
        {items.map((item, idx) => (
          <li key={idx}>
            <Button
              className="w-full text-left px-3 py-2 rounded hover:bg-green-50 text-green-900 border-b border-green-50 focus:outline-none focus:bg-green-100 font-medium"
              color="gray"
              size="md"
              style={{justifyContent: 'flex-start'}}
              onClick={() => onSelect(item)}
              aria-label={`Show answer for: ${item.query}`}
            >
              {item.query}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default History;
