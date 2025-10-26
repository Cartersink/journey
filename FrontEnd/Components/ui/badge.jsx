import React from 'react';

// A simple placeholder for the badge component
export const Badge = ({ className, children }) => (
  <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${className}`}>
    {children}
  </span>
);