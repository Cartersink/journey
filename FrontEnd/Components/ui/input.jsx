import React from 'react';

// A simple input field
export const Input = ({ className, ...props }) => (
  <input className={`w-full p-2 border border-gray-300 rounded-md ${className}`} {...props} />
);