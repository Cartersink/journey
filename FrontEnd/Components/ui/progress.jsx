// File: FrontEnd/Components/ui/progress.jsx

import React from 'react';

// A simple progress bar using the native HTML element
export const Progress = ({ className, value, ...props }) => (
  <progress 
    className={`w-full h-2 [&::-webkit-progress-bar]:rounded-lg [&::-webkit-progress-value]:rounded-lg [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:bg-purple-600 [&::-moz-progress-bar]:bg-purple-600 ${className}`} 
    value={value} 
    max="100" 
    {...props} 
  />
);