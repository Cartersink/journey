import React from 'react';

// A simple placeholder for the alert components
export const Alert = ({ className, children }) => <div className={`p-4 border rounded-md ${className}`}>{children}</div>;
export const AlertDescription = ({ children }) => <div>{children}</div>;