import React from 'react';

export default function NavLink({ href, children, active = false, className = '', ...props }) {
  return (
    <a
      href={href}
      className={`block px-3 py-2 rounded-lg font-semibold tracking-wide transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-300/60 focus:bg-white/10 hover:bg-white/10 hover:text-green-100 ${active ? 'bg-white/10 text-green-100 shadow' : 'bg-white/0 text-white'} ${className}`}
      {...props}
    >
      {children}
    </a>
  );
}
