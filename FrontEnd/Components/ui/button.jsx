import React from 'react';

// A simple button
export const Button = ({ className, children, ...props }) => (
  <button className={`px-4 py-2 bg-purple-600 text-white rounded-md ${className}`} {...props}>
    {children}
  </button>
);